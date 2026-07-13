import { useMemo } from 'react'
import { isHintCell, useMazeGame } from '../useMazeGame'
import { LAND_THICKNESS, TILE, useMazeGridLayout } from '../useMazeGridLayout'

/**
 * Palette-colored rings on tiles that still need a flip (hints / training marks).
 * Shared across every maze environment.
 */
export function HintMarkers() {
  const { session, hintRevealed, grid, theme } = useMazeGame()
  const { ox, oz } = useMazeGridLayout()

  const cells = useMemo(() => {
    if (!hintRevealed) return [] as Array<{ x: number; z: number }>
    const out: Array<{ x: number; z: number }> = []
    for (const key of Object.keys(session.hintSet)) {
      const [xs, zs] = key.split(',')
      const x = Number(xs)
      const z = Number(zs)
      if (isHintCell(session, hintRevealed, x, z, grid)) out.push({ x, z })
    }
    return out
  }, [grid, hintRevealed, session])

  if (cells.length === 0) return null

  const y = LAND_THICKNESS * 0.5 + 0.04

  return (
    <group>
      {cells.map(({ x, z }) => (
        <group key={`${x},${z}`} position={[ox + x * TILE, y, oz + z * TILE]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[TILE * 0.28, TILE * 0.44, 28]} />
            <meshBasicMaterial
              color={theme.aerialHint}
              transparent
              opacity={0.95}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
            <ringGeometry args={[TILE * 0.18, TILE * 0.26, 28]} />
            <meshBasicMaterial
              color="#ffffff"
              transparent
              opacity={0.55}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
