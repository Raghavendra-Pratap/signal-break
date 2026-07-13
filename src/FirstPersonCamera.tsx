import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { CAMERA_VERTICAL_FOV } from './cameraConfig'
import { updateMovementYawFromCamera } from './movementYaw'
import { smoothedPlayer } from './smoothedPlayer'
import { EYE_HEIGHT, FLOOR_Y } from './useMazeGridLayout'
import { useMazeGame } from './useMazeGame'

export function FirstPersonCamera() {
  const { lookYaw, lookPitch } = useMazeGame()
  const { camera } = useThree()
  const position = useRef(new THREE.Vector3())
  const bobPhase = useRef(0)
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera && camera.fov !== CAMERA_VERTICAL_FOV) {
      camera.fov = CAMERA_VERTICAL_FOV
      camera.updateProjectionMatrix()
    }
  }, [camera])

  useFrame((_, delta) => {
    if (smoothedPlayer.moving) {
      bobPhase.current += delta * 11
    } else {
      bobPhase.current *= 0.9
    }

    const bob = Math.sin(bobPhase.current) * 0.028 * Math.min(1, bobPhase.current / 2)
    const targetPos = new THREE.Vector3(
      smoothedPlayer.x,
      FLOOR_Y + EYE_HEIGHT + bob,
      smoothedPlayer.z,
    )
    position.current.lerp(targetPos, 1 - Math.exp(-16 * delta))
    camera.position.copy(position.current)

    euler.current.set(lookPitch, lookYaw, 0)
    camera.quaternion.setFromEuler(euler.current)
    updateMovementYawFromCamera(camera)
  })

  return null
}
