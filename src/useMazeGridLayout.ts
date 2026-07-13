import { useMemo } from 'react'
import { useMazeGame } from './useMazeGame'

export const TILE = 1

/** Walkable surface — character feet rest here. */
export const FLOOR_Y = 0

/** Unified obstacle height across every environment (world units). */
export const WALL_HEIGHT = 1.35

/** Floor tile thickness; top face aligns with {@link FLOOR_Y}. */
export const LAND_THICKNESS = 0.1

export const LAND_CENTER_Y = FLOOR_Y - LAND_THICKNESS / 2

/** Obstacle center Y when the base sits on {@link FLOOR_Y}. */
export const WALL_CENTER_Y = FLOOR_Y + WALL_HEIGHT / 2

/** Target humanoid height in world units. */
export const CHARACTER_HEIGHT = 1.75

/** Global scale applied to every playable character. */
export const CHARACTER_WORLD_SCALE = 1

/** Eye / look-at height — ~58% of {@link CHARACTER_HEIGHT}. */
export const EYE_HEIGHT = CHARACTER_HEIGHT * 0.58

export function useMazeGridLayout() {
  const { grid } = useMazeGame()

  return useMemo(() => {
    const cols = grid[0].length
    const rows = grid.length
    const ox = -(cols * TILE) / 2 + TILE / 2
    const oz = -(rows * TILE) / 2 + TILE / 2
    const span = Math.max(cols, rows) * TILE

    return { grid, cols, rows, ox, oz, span, maxCells: rows * cols }
  }, [grid])
}
