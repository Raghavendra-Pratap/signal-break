import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { DIRECTION_DELTA } from './types'
import { useMazeGame } from './useMazeGame'

const TILE = 1

export function PlayerCharacter() {
  const { player, facing, grid } = useMazeGame()
  const groupRef = useRef<THREE.Group>(null)
  const target = useRef(new THREE.Vector3())

  const origin = useMemo(() => {
    const ox = -(grid[0].length * TILE) / 2 + TILE / 2
    const oz = -(grid.length * TILE) / 2 + TILE / 2
    return { ox, oz }
  }, [grid])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    target.current.set(
      origin.ox + player.x * TILE,
      0.22,
      origin.oz + player.z * TILE,
    )
    groupRef.current.position.lerp(target.current, 1 - Math.exp(-14 * delta))

    const face = DIRECTION_DELTA[facing]
    const yaw = Math.atan2(face.x, face.z)
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      yaw,
      1 - Math.exp(-10 * delta),
    )
  })

  return (
    <group ref={groupRef}>
      <mesh castShadow position={[0, 0.18, 0]}>
        <capsuleGeometry args={[0.18, 0.28, 6, 12]} />
        <meshStandardMaterial color="#f5c842" emissive="#6b4a10" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, 0.42, 0]} castShadow>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial color="#ffe8b8" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.08, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.06, 0.18, 6]} />
        <meshStandardMaterial color="#5ec8ff" emissive="#1a4a66" emissiveIntensity={0.35} />
      </mesh>
    </group>
  )
}
