import * as THREE from 'three'

/** Ground-plane yaw used for camera-relative movement (updated each frame by active camera). */
export const movementYaw = { current: Math.PI }

export const sceneCamera = { current: null as THREE.Camera | null }

export function readGroundYawFromCamera(camera: THREE.Camera): number | null {
  const forward = new THREE.Vector3()
  camera.getWorldDirection(forward)
  forward.y = 0
  if (forward.lengthSq() < 0.0001) return null
  forward.normalize()
  return Math.atan2(forward.x, forward.z)
}

export function updateMovementYawFromCamera(camera: THREE.Camera) {
  const yaw = readGroundYawFromCamera(camera)
  if (yaw !== null) movementYaw.current = yaw
}
