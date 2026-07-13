import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { MazeEnvironmentId } from '../../environments'
import {
  FLOOR_Y,
  LAND_CENTER_Y,
  LAND_THICKNESS,
  TILE,
  WALL_CENTER_Y,
  WALL_HEIGHT,
} from '../../useMazeGridLayout'
import {
  easeOutCubic,
  flipWeights,
  landMaterialProps,
  type TileFlipVisualProps,
  wallMaterialProps,
} from './flipUtils'

/** Classic box tile — rotates upright / flat. */
export function BlockTileFlip({ flip, worldX, worldZ, theme }: TileFlipVisualProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const pivotRef = useRef<THREE.Group>(null)
  const landColor = useMemo(() => new THREE.Color(theme.land), [theme.land])
  const wallColor = useMemo(() => new THREE.Color(theme.wall), [theme.wall])

  useFrame(() => {
    const t = easeOutCubic(Math.min(1, flip.progress))
    const toWall = flip.from === 0
    const startRot = toWall ? 0 : -Math.PI / 2
    const endRot = toWall ? -Math.PI / 2 : 0
    const startH = toWall ? LAND_THICKNESS : WALL_HEIGHT
    const endH = toWall ? WALL_HEIGHT : LAND_THICKNESS

    const rotX = THREE.MathUtils.lerp(startRot, endRot, t)
    const height = THREE.MathUtils.lerp(startH, endH, t)

    if (pivotRef.current) pivotRef.current.rotation.x = rotX
    if (meshRef.current) {
      meshRef.current.position.y = height / 2
      meshRef.current.scale.y = height / LAND_THICKNESS
      const mat = meshRef.current.material as THREE.MeshStandardMaterial
      mat.color.copy(landColor).lerp(wallColor, toWall ? t : 1 - t)
    }
  })

  return (
    <group position={[worldX, FLOOR_Y, worldZ]}>
      <group ref={pivotRef}>
        <mesh ref={meshRef} castShadow receiveShadow>
          <boxGeometry args={[TILE * 0.92, LAND_THICKNESS, TILE * 0.92]} />
          <meshStandardMaterial {...landMaterialProps(theme)} />
        </mesh>
      </group>
    </group>
  )
}

/** Polished floor slab morphs into a rising marble pillar. */
export function GalleryTileFlip({ flip, worldX, worldZ, theme }: TileFlipVisualProps) {
  const floorRef = useRef<THREE.Mesh>(null)
  const pillarRef = useRef<THREE.Mesh>(null)
  const landMat = useMemo(
    () => new THREE.MeshStandardMaterial({ ...landMaterialProps(theme), roughness: 0.28, metalness: 0.08 }),
    [theme],
  )
  const wallMat = useMemo(
    () => new THREE.MeshStandardMaterial({ ...wallMaterialProps(theme), roughness: 0.35, metalness: 0.12 }),
    [theme],
  )

  useFrame(() => {
    const { land, wall } = flipWeights(flip)
    if (floorRef.current) {
      floorRef.current.visible = land > 0.02
      floorRef.current.scale.set(1, land, 1)
      floorRef.current.position.y = LAND_CENTER_Y - FLOOR_Y
    }
    if (pillarRef.current) {
      pillarRef.current.visible = wall > 0.02
      pillarRef.current.scale.set(wall, wall, wall)
      pillarRef.current.position.y = (wall * WALL_HEIGHT) / 2
    }
  })

  return (
    <group position={[worldX, FLOOR_Y, worldZ]}>
      <mesh ref={floorRef} material={landMat} receiveShadow>
        <boxGeometry args={[TILE * 0.94, LAND_THICKNESS, TILE * 0.94]} />
      </mesh>
      <mesh ref={pillarRef} material={wallMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.11, 0.14, WALL_HEIGHT, 10]} />
      </mesh>
    </group>
  )
}

const HEDGE_RADIUS = 0.46
const hedgeScaleY = WALL_HEIGHT / (HEDGE_RADIUS * 2)

/** Stepping stone sinks while a hedge sphere grows in. */
export function GardenTileFlip({ flip, worldX, worldZ, theme }: TileFlipVisualProps) {
  const stoneRef = useRef<THREE.Mesh>(null)
  const hedgeRef = useRef<THREE.Mesh>(null)
  const landMat = useMemo(
    () => new THREE.MeshStandardMaterial({ ...landMaterialProps(theme), roughness: 0.92 }),
    [theme],
  )
  const wallMat = useMemo(
    () => new THREE.MeshStandardMaterial({ ...wallMaterialProps(theme), roughness: 0.88 }),
    [theme],
  )
  const wobble = ((flip.x * 17 + flip.z * 31) % 7) * 0.004

  useFrame(() => {
    const { land, wall } = flipWeights(flip)
    if (stoneRef.current) {
      stoneRef.current.visible = land > 0.02
      const s = land
      stoneRef.current.scale.set(s, s, s)
      stoneRef.current.position.y = LAND_CENTER_Y - FLOOR_Y
    }
    if (hedgeRef.current) {
      hedgeRef.current.visible = wall > 0.02
      const sy = hedgeScaleY * wall + wobble * wall
      hedgeRef.current.scale.set(1.02 * wall, sy, 1.02 * wall)
      hedgeRef.current.position.y = WALL_CENTER_Y - FLOOR_Y + wobble * wall
    }
  })

  return (
    <group position={[worldX, FLOOR_Y, worldZ]}>
      <mesh ref={stoneRef} material={landMat} receiveShadow>
        <cylinderGeometry args={[0.4, 0.42, LAND_THICKNESS, 14]} />
      </mesh>
      <mesh ref={hedgeRef} material={wallMat} castShadow receiveShadow>
        <sphereGeometry args={[HEDGE_RADIUS, 10, 8]} />
      </mesh>
    </group>
  )
}

/** Hex path tile compresses into a carved column. */
export function TempleTileFlip({ flip, worldX, worldZ, theme }: TileFlipVisualProps) {
  const floorRef = useRef<THREE.Mesh>(null)
  const columnRef = useRef<THREE.Mesh>(null)
  const landMat = useMemo(
    () => new THREE.MeshStandardMaterial({ ...landMaterialProps(theme), roughness: 0.88 }),
    [theme],
  )
  const wallMat = useMemo(
    () => new THREE.MeshStandardMaterial({ ...wallMaterialProps(theme), roughness: 0.82 }),
    [theme],
  )
  const columnRot = ((flip.x + flip.z) % 6) * (Math.PI / 3)

  useFrame(() => {
    const { land, wall } = flipWeights(flip)
    if (floorRef.current) {
      floorRef.current.visible = land > 0.02
      floorRef.current.scale.set(land, land, land)
      floorRef.current.position.y = LAND_CENTER_Y - FLOOR_Y
    }
    if (columnRef.current) {
      columnRef.current.visible = wall > 0.02
      columnRef.current.scale.set(wall, wall, wall)
      columnRef.current.position.y = (wall * WALL_HEIGHT) / 2
    }
  })

  return (
    <group position={[worldX, FLOOR_Y, worldZ]}>
      <mesh ref={floorRef} rotation={[0, Math.PI / 6, 0]} material={landMat} receiveShadow>
        <cylinderGeometry args={[0.46, 0.48, LAND_THICKNESS, 6]} />
      </mesh>
      <mesh ref={columnRef} rotation={[0, columnRot, 0]} material={wallMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.28, WALL_HEIGHT, 6]} />
      </mesh>
    </group>
  )
}

/** Floor panel dims while a thin holo wall rises. */
export function HologramTileFlip({ flip, worldX, worldZ, theme }: TileFlipVisualProps) {
  const floorRef = useRef<THREE.Mesh>(null)
  const wallRef = useRef<THREE.Mesh>(null)
  const landMat = useMemo(
    () => new THREE.MeshStandardMaterial({ ...landMaterialProps(theme), metalness: 0.35 }),
    [theme],
  )
  const wallMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        ...wallMaterialProps(theme, true),
        metalness: 0.25,
      }),
    [theme],
  )

  useFrame(() => {
    const { land, wall } = flipWeights(flip)
    if (floorRef.current) {
      floorRef.current.visible = land > 0.02
      floorRef.current.scale.set(1, land, 1)
      floorRef.current.position.y = LAND_CENTER_Y - FLOOR_Y
    }
    if (wallRef.current) {
      wallRef.current.visible = wall > 0.02
      wallRef.current.scale.set(wall, wall, wall)
      wallRef.current.position.y = WALL_CENTER_Y - FLOOR_Y
      wallMat.opacity = 0.72 * wall
    }
  })

  return (
    <group position={[worldX, FLOOR_Y, worldZ]}>
      <mesh ref={floorRef} material={landMat} receiveShadow>
        <boxGeometry args={[TILE * 0.88, LAND_THICKNESS, TILE * 0.88]} />
      </mesh>
      <mesh ref={wallRef} material={wallMat}>
        <boxGeometry args={[TILE * 0.78, WALL_HEIGHT, 0.06]} />
      </mesh>
    </group>
  )
}

export function EnvironmentTileFlip({
  environmentId,
  ...props
}: TileFlipVisualProps & { environmentId: MazeEnvironmentId }) {
  switch (environmentId) {
    case 'blocks':
      return <BlockTileFlip {...props} />
    case 'gallery':
      return <GalleryTileFlip {...props} />
    case 'garden':
      return <GardenTileFlip {...props} />
    case 'temple':
      return <TempleTileFlip {...props} />
    case 'hologram':
      return <HologramTileFlip {...props} />
    default:
      return <GalleryTileFlip {...props} />
  }
}
