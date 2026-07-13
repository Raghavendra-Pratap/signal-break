import type { MazeTheme } from '../themes'

const STUDIO_SKY = '#d4e2f0'
const STUDIO_GROUND = '#b8c8d8'

export const LIGHT_STUDIO_FOG = '#e8f0f8'

/** Bright sky / studio floor for light mode. */
export function LightBackdrop({
  theme,
  forceBright,
}: {
  theme: MazeTheme
  forceBright: boolean
}) {
  const sky = forceBright ? STUDIO_SKY : theme.sky

  return (
    <>
      <color attach="background" args={[sky]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial
          color={forceBright ? STUDIO_GROUND : theme.hemisphereGround}
          roughness={0.95}
        />
      </mesh>
    </>
  )
}

export function lightModeFog(theme: MazeTheme, forceBright: boolean) {
  return forceBright ? LIGHT_STUDIO_FOG : theme.fog
}
