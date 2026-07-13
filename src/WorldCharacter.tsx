import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type * as THREE from 'three'
import { ProceduralWorldModel } from './character/ProceduralWorldModel'
import { smoothedPlayer } from './smoothedPlayer'
import { CHARACTER_WORLD_SCALE, FLOOR_Y } from './useMazeGridLayout'
import { movementYaw } from './movementYaw'
import { useMazeGame } from './useMazeGame'

/** Third-person / top-down Blockman at the player's world position. */
export function WorldCharacter() {
  const { toggles, character } = useMazeGame()
  const root = useRef<THREE.Group>(null)
  const movingRef = useRef(false)
  const punch = useRef(0)
  const lastToggles = useRef(toggles)

  useFrame((_, delta) => {
    if (!root.current) return

    root.current.position.set(smoothedPlayer.x, FLOOR_Y, smoothedPlayer.z)
    root.current.rotation.y = movementYaw.current + character.faceOffset

    movingRef.current = smoothedPlayer.moving

    if (toggles > lastToggles.current) {
      punch.current = 1
      lastToggles.current = toggles
    }
    punch.current = Math.max(0, punch.current - delta * 3.8)
  })

  const worldScale = CHARACTER_WORLD_SCALE * character.scale

  return (
    <group ref={root}>
      <group scale={worldScale}>
        <ProceduralWorldModel config={character} movingRef={movingRef} punchRef={punch} />
      </group>
    </group>
  )
}
