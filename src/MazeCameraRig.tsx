import { FirstPersonCamera } from './FirstPersonCamera'
import { OrbitMazeCamera } from './OrbitMazeCamera'
import { ThirdPersonCamera } from './ThirdPersonCamera'
import { TopDownCamera } from './TopDownCamera'
import { useMazeGame } from './useMazeGame'

export function MazeCameraRig() {
  const { cameraMode } = useMazeGame()

  return (
    <>
      {cameraMode === 'firstPerson' && <FirstPersonCamera />}
      {cameraMode === 'thirdPerson' && <ThirdPersonCamera />}
      {cameraMode === 'topDown' && <TopDownCamera />}
      {cameraMode === 'orbit' && <OrbitMazeCamera />}
    </>
  )
}
