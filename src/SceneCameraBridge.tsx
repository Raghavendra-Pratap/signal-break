import { useFrame, useThree } from '@react-three/fiber'
import { sceneCamera } from './movementYaw'

/** Keeps a live reference to the active Three.js camera for input handling. */
export function SceneCameraBridge() {
  const { camera } = useThree()

  useFrame(() => {
    sceneCamera.current = camera
  })

  return null
}
