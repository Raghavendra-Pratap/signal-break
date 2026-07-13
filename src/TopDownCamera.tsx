import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import * as THREE from 'three'
import { topDownCameraHeight, useMazeWorld } from './useMazeWorld'

const TOP_DOWN_FOV = 52

export function TopDownCamera() {
  const { halfW, halfH, centerX, centerZ } = useMazeWorld()
  const { camera, size } = useThree()

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    const height = topDownCameraHeight(halfW, halfH, TOP_DOWN_FOV, aspect)

    camera.position.set(centerX, height, centerZ + 0.001)
    camera.up.set(0, 1, 0)
    camera.lookAt(centerX, 0, centerZ)

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = TOP_DOWN_FOV
      camera.aspect = aspect
      camera.near = 0.1
      camera.far = height * 3 + Math.max(halfW, halfH) * 2
      camera.updateProjectionMatrix()
    }
  }, [camera, centerX, centerZ, halfH, halfW, size.height, size.width])

  return null
}
