import { useMemo } from 'react'
import { useMazeGame } from './useMazeGame'

const TILE = 1

export function useMazeWorld() {
  const { player, grid } = useMazeGame()

  return useMemo(() => {
    const cols = grid[0].length
    const rows = grid.length
    const ox = -(cols * TILE) / 2 + TILE / 2
    const oz = -(rows * TILE) / 2 + TILE / 2
    const halfW = (cols * TILE) / 2
    const halfH = (rows * TILE) / 2
    const halfExtent = Math.max(halfW, halfH)
    const span = Math.max(cols, rows) * TILE

    return {
      ox,
      oz,
      cols,
      rows,
      span,
      halfExtent,
      halfW,
      halfH,
      centerX: 0,
      centerZ: 0,
      playerX: ox + player.x * TILE,
      playerZ: oz + player.z * TILE,
    }
  }, [grid, player.x, player.z])
}

/** Perspective camera height to frame the full maze from above. */
export function topDownCameraHeight(
  halfW: number,
  halfH: number,
  fovDeg: number,
  aspect: number,
) {
  const margin = 1.35
  const vfov = (fovDeg * Math.PI) / 180
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect)
  const heightForV = (halfH * margin) / Math.tan(vfov / 2)
  const heightForH = (halfW * margin) / Math.tan(hfov / 2)
  return Math.max(heightForV, heightForH)
}
