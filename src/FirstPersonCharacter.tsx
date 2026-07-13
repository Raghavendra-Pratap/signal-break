import { useFrame, useThree } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import * as THREE from 'three'
import type { FirstPersonMaterials } from './useThemeMaterials'
import { smoothedPlayer } from './smoothedPlayer'
import { useFirstPersonMaterials } from './useThemeMaterials'
import { useMazeGame } from './useMazeGame'

const UPPER_ARM = 0.17
const FOREARM = 0.15
const HAND_DEPTH = 0.1

function Hand({
  side,
  material,
}: {
  side: 'left' | 'right'
  material: THREE.MeshStandardMaterial
}) {
  const sign = side === 'left' ? -1 : 1

  return (
    <group rotation={[0.12, sign * 0.08, sign * -0.05]}>
      <mesh material={material} position={[0, -0.01, -HAND_DEPTH * 0.2]}>
        <boxGeometry args={[0.08, 0.06, HAND_DEPTH]} />
      </mesh>
    </group>
  )
}

function ArmMesh({
  side,
  materials,
  shoulderRef,
  forearmRef,
}: {
  side: 'left' | 'right'
  materials: FirstPersonMaterials
  shoulderRef: RefObject<THREE.Group>
  forearmRef: RefObject<THREE.Group>
}) {
  const sign = side === 'left' ? -1 : 1

  return (
    <group position={[sign * 0.21, -0.2, -0.1]}>
      <group ref={shoulderRef} rotation={[0, sign * 0.12, sign * 0.18]}>
        <mesh material={materials.suit} position={[0, -UPPER_ARM * 0.5, 0]}>
          <boxGeometry args={[0.06, UPPER_ARM, 0.06]} />
        </mesh>
        <group ref={forearmRef} position={[0, -UPPER_ARM, 0]} rotation={[0.48, 0, sign * -0.06]}>
          <mesh material={materials.suit} position={[0, -FOREARM * 0.5, 0]}>
            <boxGeometry args={[0.055, FOREARM, 0.055]} />
          </mesh>
          <group position={[0, -FOREARM, 0]}>
            <Hand side={side} material={materials.suit} />
          </group>
        </group>
      </group>
    </group>
  )
}

function Torso({ materials }: { materials: FirstPersonMaterials }) {
  return (
    <>
      <mesh material={materials.suit} position={[0, 0.04, 0]}>
        <boxGeometry args={[0.42, 0.28, 0.2]} />
      </mesh>
      <mesh material={materials.accent} position={[0, 0.04, 0.11]}>
        <boxGeometry args={[0.14, 0.04, 0.02]} />
      </mesh>
      <mesh material={materials.suitDark} position={[0, -0.16, 0.01]}>
        <boxGeometry args={[0.4, 0.18, 0.19]} />
      </mesh>
    </>
  )
}

function LegPair({
  materials,
  leftLegRef,
  rightLegRef,
}: {
  materials: FirstPersonMaterials
  leftLegRef: RefObject<THREE.Group>
  rightLegRef: RefObject<THREE.Group>
}) {
  const legMesh = (ref: RefObject<THREE.Group>, x: number) => (
    <group ref={ref} position={[x, 0, 0]}>
      <mesh material={materials.suitDark} position={[0, -0.1, 0]}>
        <boxGeometry args={[0.1, 0.14, 0.1]} />
      </mesh>
      <mesh material={materials.shoe} position={[0, -0.22, 0.03]}>
        <boxGeometry args={[0.08, 0.05, 0.14]} />
      </mesh>
    </group>
  )

  return (
    <>
      {legMesh(leftLegRef, -0.11)}
      {legMesh(rightLegRef, 0.11)}
    </>
  )
}

/** Camera-attached first-person Blockman body. */
export function FirstPersonCharacter() {
  const { camera } = useThree()
  const { toggles } = useMazeGame()
  const materials = useFirstPersonMaterials()

  const root = useRef<THREE.Group>(null)
  const torso = useRef<THREE.Group>(null)
  const legs = useRef<THREE.Group>(null)
  const leftShoulder = useRef<THREE.Group>(null)
  const rightShoulder = useRef<THREE.Group>(null)
  const leftForearm = useRef<THREE.Group>(null)
  const rightForearm = useRef<THREE.Group>(null)
  const leftLeg = useRef<THREE.Group>(null)
  const rightLeg = useRef<THREE.Group>(null)

  const walkPhase = useRef(0)
  const breathPhase = useRef(0)
  const punch = useRef(0)
  const lastToggles = useRef(toggles)

  useFrame((_, delta) => {
    if (!root.current) return

    root.current.position.copy(camera.position)
    root.current.quaternion.copy(camera.quaternion)

    const moved = smoothedPlayer.moving
    if (moved) {
      walkPhase.current += delta * 10.5
    } else {
      walkPhase.current *= 0.92
    }

    breathPhase.current += delta * 1.6

    if (toggles > lastToggles.current) {
      punch.current = 1
      lastToggles.current = toggles
    }
    punch.current = Math.max(0, punch.current - delta * 3.8)

    const walk = Math.sin(walkPhase.current)
    const walkAmp = moved ? 0.34 : 0.05
    const breath = Math.sin(breathPhase.current) * 0.012
    const stride = walk * 0.14

    if (leftShoulder.current) leftShoulder.current.rotation.x = -walk * walkAmp + breath
    if (rightShoulder.current) {
      rightShoulder.current.rotation.x = walk * walkAmp - punch.current * 0.9 + breath
    }
    if (leftForearm.current) leftForearm.current.rotation.x = 0.48 + 0.08
    if (rightForearm.current) {
      rightForearm.current.rotation.x = 0.48 + 0.1 + punch.current * 0.55
    }

    if (torso.current) torso.current.position.y = -0.36 + breath
    if (legs.current) legs.current.position.y = -0.52 + breath * 0.5
    if (leftLeg.current) leftLeg.current.rotation.x = stride
    if (rightLeg.current) rightLeg.current.rotation.x = -stride
  })

  return (
    <group ref={root}>
      <group ref={torso} position={[0, -0.36, -0.06]}>
        <Torso materials={materials} />
      </group>
      <group ref={legs} position={[0, -0.52, -0.04]}>
        <LegPair materials={materials} leftLegRef={leftLeg} rightLegRef={rightLeg} />
      </group>
      <ArmMesh side="left" materials={materials} shoulderRef={leftShoulder} forearmRef={leftForearm} />
      <ArmMesh side="right" materials={materials} shoulderRef={rightShoulder} forearmRef={rightForearm} />
    </group>
  )
}
