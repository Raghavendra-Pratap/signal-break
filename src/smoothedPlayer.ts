/** Shared world-space player position smoothed between grid steps. */
export const smoothedPlayer = {
  x: 0,
  z: 0,
  moving: false,
  initialized: false,
}

export const STEP_MOVE_DURATION = 0.28

export function resetSmoothedPlayer(x: number, z: number) {
  smoothedPlayer.x = x
  smoothedPlayer.z = z
  smoothedPlayer.moving = false
  smoothedPlayer.initialized = true
}
