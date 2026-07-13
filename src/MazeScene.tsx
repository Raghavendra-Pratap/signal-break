import { MazeCameraRig } from './MazeCameraRig'
import { SceneCameraBridge } from './SceneCameraBridge'
import { SmoothedPlayerBridge } from './SmoothedPlayerBridge'
import { FirstPersonCharacter } from './FirstPersonCharacter'
import { LightBackdrop, lightModeFog } from './environment/LightBackdrop'
import { MazeEnvironment } from './environment/MazeEnvironment'
import { MazeSunLight } from './environment/MazeSunLight'
import { SpaceBackdrop, SPACE_FOG } from './environment/SpaceBackdrop'
import { WorldCharacter } from './WorldCharacter'
import { useMazeWorld } from './useMazeWorld'
import { useMazeGame } from './useMazeGame'

export function MazeScene() {
  const { grid, cameraMode, theme, lightMode } = useMazeGame()
  const { span } = useMazeWorld()
  const showFirstPersonBody = cameraMode === 'firstPerson'
  const showWorldCharacter = cameraMode !== 'firstPerson'
  const overview = cameraMode === 'topDown' || cameraMode === 'orbit'
  const fogNear = overview ? span * 0.35 : 4
  const fogFar = overview ? span * 4.5 + 35 : 22
  const forceBrightSky = lightMode && Boolean(theme.isDarkPalette)
  const fogColor = lightMode ? lightModeFog(theme, forceBrightSky) : SPACE_FOG
  const ambientMul = lightMode ? 1.2 : 0.85

  return (
    <>
      {lightMode ? (
        <LightBackdrop theme={theme} forceBright={forceBrightSky} />
      ) : (
        <SpaceBackdrop span={span} />
      )}
      <fog attach="fog" args={[fogColor, fogNear, fogFar]} />
      <ambientLight intensity={theme.ambientIntensity * ambientMul} />
      <MazeSunLight theme={theme} intensityScale={lightMode ? 1.1 : 1} />
      <hemisphereLight
        args={[theme.hemisphereSky, theme.hemisphereGround, theme.hemisphereIntensity * (lightMode ? 0.9 : 0.7)]}
      />
      {!lightMode ? (
        <pointLight position={[0, span * 0.6, 0]} intensity={0.25} color="#6a8cff" distance={span * 3} />
      ) : null}

      <MazeEnvironment />
      <SmoothedPlayerBridge />
      <MazeCameraRig />
      <SceneCameraBridge />
      {showFirstPersonBody ? <FirstPersonCharacter /> : null}
      {showWorldCharacter ? <WorldCharacter /> : null}

      <group visible={false}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[grid.length, 0.1, grid.length]} />
        </mesh>
      </group>
    </>
  )
}
