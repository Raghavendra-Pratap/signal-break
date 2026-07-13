import * as THREE from 'three'

function createLimbSegment({
  length,
  radius,
  shape,
  color,
}: {
  length: number
  radius: number
  shape: 'capsule' | 'box'
  color: number
}) {
  const geometry =
    shape === 'box'
      ? new THREE.BoxGeometry(radius * 1.8, length, radius * 1.8)
      : new THREE.CapsuleGeometry(radius, Math.max(length - radius * 2, 0.01), 4, 8)

  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.05 })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.y = -length / 2
  mesh.castShadow = true
  mesh.receiveShadow = true

  const pivot = new THREE.Group()
  pivot.add(mesh)

  const endPivot = new THREE.Group()
  endPivot.position.y = -length
  pivot.add(endPivot)

  return { pivot, endPivot }
}

export interface ProceduralRig {
  hips: THREE.Group
  neckPivot: THREE.Group
  leftArm: { shoulderPivot: THREE.Group; elbowPivot: THREE.Group }
  rightArm: { shoulderPivot: THREE.Group; elbowPivot: THREE.Group }
  leftLeg: { hipPivot: THREE.Group; kneePivot: THREE.Group }
  rightLeg: { hipPivot: THREE.Group; kneePivot: THREE.Group }
  phase: number
  idlePhase: number
  gaitAmplitude: number
  baseHipY: number
}

export function buildProceduralCharacter(config: {
  shape?: 'capsule' | 'box'
  palette?: { skin?: number; primary?: number; secondary?: number }
  scale?: number
}) {
  const { shape = 'capsule', palette = {}, scale = 1 } = config

  const skin = palette.skin ?? 0xd9a066
  const primary = palette.primary ?? 0x3b6ea5
  const secondary = palette.secondary ?? 0x27314a

  const P = {
    upperLeg: 0.45,
    lowerLeg: 0.45,
    legRadius: 0.09,
    upperArm: 0.28,
    forearm: 0.25,
    armRadius: 0.06,
    torsoHeight: 0.5,
    torsoRadius: 0.17,
    headRadius: 0.13,
    neck: 0.06,
    hipWidth: 0.2,
    shoulderWidth: 0.38,
  }

  const hipHeight = P.upperLeg + P.lowerLeg
  const group = new THREE.Group()

  const hips = new THREE.Group()
  hips.position.y = hipHeight
  group.add(hips)

  const torsoGeo =
    shape === 'box'
      ? new THREE.BoxGeometry(P.torsoRadius * 2, P.torsoHeight, P.torsoRadius * 1.4)
      : new THREE.CapsuleGeometry(P.torsoRadius, Math.max(P.torsoHeight - P.torsoRadius * 2, 0.01), 4, 8)
  const torso = new THREE.Mesh(
    torsoGeo,
    new THREE.MeshStandardMaterial({ color: primary, roughness: 0.6 }),
  )
  torso.position.y = P.torsoHeight / 2
  torso.castShadow = true
  torso.receiveShadow = true
  hips.add(torso)

  const neckPivot = new THREE.Group()
  neckPivot.position.y = P.torsoHeight
  hips.add(neckPivot)

  const headGeo =
    shape === 'box'
      ? new THREE.BoxGeometry(P.headRadius * 1.6, P.headRadius * 1.8, P.headRadius * 1.6)
      : new THREE.SphereGeometry(P.headRadius, 16, 12)
  const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: skin, roughness: 0.7 }))
  head.position.y = P.neck + P.headRadius
  head.castShadow = true
  neckPivot.add(head)

  const eyeGeo = new THREE.SphereGeometry(0.015, 6, 6)
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 })
  ;[-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat)
    eye.position.set(side * P.headRadius * 0.45, P.neck + P.headRadius, P.headRadius * 0.85)
    neckPivot.add(eye)
  })

  function buildArm(sign: number) {
    const shoulderPivot = new THREE.Group()
    shoulderPivot.position.set(sign * (P.shoulderWidth / 2), P.torsoHeight - 0.05, 0)
    hips.add(shoulderPivot)

    const upper = createLimbSegment({ length: P.upperArm, radius: P.armRadius, shape, color: primary })
    shoulderPivot.add(upper.pivot)

    const lower = createLimbSegment({
      length: P.forearm,
      radius: P.armRadius * 0.85,
      shape,
      color: skin,
    })
    upper.endPivot.add(lower.pivot)

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(P.armRadius * 0.9, 8, 8),
      new THREE.MeshStandardMaterial({ color: skin, roughness: 0.7 }),
    )
    hand.castShadow = true
    lower.endPivot.add(hand)

    return { shoulderPivot, elbowPivot: upper.endPivot }
  }

  function buildLeg(sign: number) {
    const hipPivot = new THREE.Group()
    hipPivot.position.set(sign * (P.hipWidth / 2), 0, 0)
    hips.add(hipPivot)

    const upper = createLimbSegment({ length: P.upperLeg, radius: P.legRadius, shape, color: secondary })
    hipPivot.add(upper.pivot)

    const lower = createLimbSegment({
      length: P.lowerLeg,
      radius: P.legRadius * 0.85,
      shape,
      color: secondary,
    })
    upper.endPivot.add(lower.pivot)

    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(P.legRadius * 1.6, P.legRadius, P.legRadius * 2.4),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 }),
    )
    foot.position.set(0, -P.legRadius * 0.4, P.legRadius * 0.9)
    foot.castShadow = true
    lower.endPivot.add(foot)

    return { hipPivot, kneePivot: upper.endPivot }
  }

  const leftArm = buildArm(1)
  const rightArm = buildArm(-1)
  const leftLeg = buildLeg(1)
  const rightLeg = buildLeg(-1)

  group.scale.setScalar(scale)

  const rig: ProceduralRig = {
    hips,
    neckPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    phase: Math.random() * Math.PI * 2,
    idlePhase: Math.random() * Math.PI * 2,
    gaitAmplitude: 0,
    baseHipY: hipHeight,
  }

  return { group, rig }
}

export function updateProceduralRig(
  rig: ProceduralRig,
  moving: boolean,
  running: boolean,
  delta: number,
  punch = 0,
) {
  const targetAmp = moving ? (running ? 1 : 0.62) : 0
  const smoothing = 1 - Math.pow(0.0001, delta)
  rig.gaitAmplitude = THREE.MathUtils.lerp(rig.gaitAmplitude, targetAmp, smoothing)

  const cycleSpeed = moving ? (running ? 9.5 : 6.0) : 1.6
  rig.phase += delta * cycleSpeed
  rig.idlePhase += delta * 1.4

  const amp = rig.gaitAmplitude
  const legSwing = 0.62 * amp
  const kneeBend = 0.9 * amp
  const armSwing = 0.5 * amp

  const s = Math.sin(rig.phase)
  const legL = s
  const legR = -s

  rig.leftLeg.hipPivot.rotation.x = legL * legSwing
  rig.rightLeg.hipPivot.rotation.x = legR * legSwing
  rig.leftLeg.kneePivot.rotation.x = Math.max(0, Math.sin(rig.phase + Math.PI * 0.4)) * kneeBend
  rig.rightLeg.kneePivot.rotation.x = Math.max(0, Math.sin(rig.phase + Math.PI * 1.4)) * kneeBend

  rig.leftArm.shoulderPivot.rotation.x = legR * armSwing
  rig.rightArm.shoulderPivot.rotation.x = legL * armSwing - punch * 0.95
  rig.leftArm.elbowPivot.rotation.x = 0.2 * amp + Math.max(0, -Math.cos(rig.phase)) * 0.3 * amp
  rig.rightArm.elbowPivot.rotation.x =
    0.2 * amp + Math.max(0, -Math.cos(rig.phase + Math.PI)) * 0.3 * amp + punch * 0.65

  const bob = Math.abs(Math.sin(rig.phase * 2)) * 0.05 * amp
  const breathe = Math.sin(rig.idlePhase) * 0.01 * (1 - amp)
  rig.hips.position.y = rig.baseHipY + bob + breathe

  rig.hips.rotation.x = -0.15 * (running ? amp : 0) - punch * 0.12
  rig.neckPivot.rotation.y = Math.sin(rig.idlePhase * 0.6) * 0.08 * (1 - amp)
}
