import type { Direction } from './types'
import type { CameraMode } from './cameraConfig'

/** Ground heading (radians, south = 0) for each cardinal. */
export const DIRECTION_GROUND_YAW: Record<Direction, number> = {
  south: 0,
  east: Math.PI / 2,
  north: Math.PI,
  west: -Math.PI / 2,
}

/**
 * First-person / top-down: lookYaw 0 looks −Z (north).
 * Third-person boom sits behind the avatar, so lookYaw 0 faces +Z (south).
 */
export function directionToLookYaw(direction: Direction, cameraMode: CameraMode): number {
  if (cameraMode === 'thirdPerson') {
    switch (direction) {
      case 'south':
        return 0
      case 'north':
        return Math.PI
      case 'east':
        return Math.PI / 2
      case 'west':
        return -Math.PI / 2
    }
  }

  switch (direction) {
    case 'north':
      return 0
    case 'south':
      return Math.PI
    case 'east':
      return Math.PI / 2
    case 'west':
      return -Math.PI / 2
  }
}

/** @deprecated Prefer directionToLookYaw(direction, cameraMode) */
export const DIRECTION_CAMERA_YAW: Record<Direction, number> = {
  north: 0,
  east: Math.PI / 2,
  south: Math.PI,
  west: -Math.PI / 2,
}

/** Map ground heading (radians, south = 0) to the nearest cardinal maze direction. */
export function yawToDirection(yaw: number): Direction {
  const n = ((yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  if (n >= (7 * Math.PI) / 4 || n < Math.PI / 4) return 'south'
  if (n < (3 * Math.PI) / 4) return 'east'
  if (n < (5 * Math.PI) / 4) return 'north'
  return 'west'
}

/** Turn 90° counter-clockwise when viewed from above (player's left). */
export function turnLeft(direction: Direction): Direction {
  switch (direction) {
    case 'north':
      return 'west'
    case 'west':
      return 'south'
    case 'south':
      return 'east'
    case 'east':
      return 'north'
  }
}

/** Turn 90° clockwise when viewed from above (player's right). */
export function turnRight(direction: Direction): Direction {
  switch (direction) {
    case 'north':
      return 'east'
    case 'east':
      return 'south'
    case 'south':
      return 'west'
    case 'west':
      return 'north'
  }
}

export function oppositeDirection(direction: Direction): Direction {
  switch (direction) {
    case 'north':
      return 'south'
    case 'south':
      return 'north'
    case 'east':
      return 'west'
    case 'west':
      return 'east'
  }
}

/**
 * Convert Three.js camera Y rotation to ground heading for maze movement.
 * Camera yaw 0 looks down -Z (north); maze south = 0 on the ground plane.
 */
export function cameraYawToGroundYaw(cameraYaw: number): number {
  return Math.atan2(Math.sin(cameraYaw), -Math.cos(cameraYaw))
}

export function cameraYawToDirection(cameraYaw: number): Direction {
  return yawToDirection(cameraYawToGroundYaw(cameraYaw))
}

/** Movement key relative to where the camera is looking. */
export function movementKeyToDirection(key: string, cameraYaw: number): Direction | null {
  const groundYaw = cameraYawToGroundYaw(cameraYaw)
  return groundMovementKeyToDirection(key, groundYaw)
}

/** Movement key relative to a ground heading (south = 0). */
export function groundMovementKeyToDirection(key: string, groundYaw: number): Direction | null {
  switch (key) {
    case 'ArrowUp':
    case 'w':
      return yawToDirection(groundYaw)
    case 'ArrowDown':
    case 's':
      return yawToDirection(groundYaw + Math.PI)
    case 'ArrowLeft':
    case 'a':
      return yawToDirection(groundYaw - Math.PI / 2)
    case 'ArrowRight':
    case 'd':
      return yawToDirection(groundYaw + Math.PI / 2)
    default:
      return null
  }
}
