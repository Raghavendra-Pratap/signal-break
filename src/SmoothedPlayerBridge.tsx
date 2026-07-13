import { useFrame } from '@react-three/fiber'
import { resetSmoothedPlayer, smoothedPlayer, STEP_MOVE_DURATION } from './smoothedPlayer'
import { TILE } from './useMazeGridLayout'
import { useMazeWorld } from './useMazeWorld'

/** Keeps {@link smoothedPlayer} lerped toward the logical grid position each frame. */
export function SmoothedPlayerBridge() {
  const { playerX, playerZ } = useMazeWorld()

  useFrame((_, delta) => {
    if (!smoothedPlayer.initialized) {
      resetSmoothedPlayer(playerX, playerZ)
      return
    }

    const dx = playerX - smoothedPlayer.x
    const dz = playerZ - smoothedPlayer.z
    const dist = Math.hypot(dx, dz)

    if (dist > TILE * 1.05) {
      resetSmoothedPlayer(playerX, playerZ)
      return
    }

    if (dist < 0.0005) {
      smoothedPlayer.x = playerX
      smoothedPlayer.z = playerZ
      smoothedPlayer.moving = false
      return
    }

    const step = Math.min(1, delta / STEP_MOVE_DURATION)
    smoothedPlayer.x += dx * step
    smoothedPlayer.z += dz * step
    smoothedPlayer.moving = true

    if (Math.hypot(playerX - smoothedPlayer.x, playerZ - smoothedPlayer.z) < 0.008) {
      smoothedPlayer.x = playerX
      smoothedPlayer.z = playerZ
      smoothedPlayer.moving = false
    }
  })

  return null
}
