import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { updateMovementYawFromCamera } from './movementYaw'
import { smoothedPlayer } from './smoothedPlayer'
import { EYE_HEIGHT, FLOOR_Y, WALL_HEIGHT } from './useMazeGridLayout'
import { useMazeGame } from './useMazeGame'

const THIRD_PERSON_FOV = 68
const DISTANCE = 2.35
/** Vertical camera offset — proportional to unified wall height. */
const THIRD_PERSON_BOOM = WALL_HEIGHT * 0.78

export function ThirdPersonCamera() {
  const { lookYaw, lookPitch } = useMazeGame()
  const { camera } = useThree()
  const lookTarget = useRef(new THREE.Vector3())
  const desired = useRef(new THREE.Vector3())

  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = THIRD_PERSON_FOV
      camera.updateProjectionMatrix()
    }
  }, [camera])

  useFrame((_, delta) => {
    const pitch = THREE.MathUtils.clamp(lookPitch, -0.35, 0.55)
    const horizontal = DISTANCE * Math.cos(pitch)
    const vertical = THIRD_PERSON_BOOM + DISTANCE * Math.sin(-pitch)

    const cx = smoothedPlayer.x - Math.sin(lookYaw) * horizontal
    const cz = smoothedPlayer.z - Math.cos(lookYaw) * horizontal
    const cy = FLOOR_Y + EYE_HEIGHT + vertical

    desired.current.set(cx, cy, cz)
    camera.position.lerp(desired.current, 1 - Math.exp(-10 * delta))

    lookTarget.current.set(smoothedPlayer.x, FLOOR_Y + EYE_HEIGHT + 0.08, smoothedPlayer.z)
    camera.lookAt(lookTarget.current)
    updateMovementYawFromCamera(camera)
  })

  return null
}
