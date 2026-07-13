import type { MazeTheme } from '../../themes'
import type { Cell } from '../../types'

export interface ActiveFlip {
  id: number
  x: number
  z: number
  from: Cell
  progress: number
}

export interface TileFlipVisualProps {
  flip: ActiveFlip
  worldX: number
  worldZ: number
  theme: MazeTheme
}

export function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

export function flipWeights(flip: ActiveFlip) {
  const t = easeOutCubic(Math.min(1, flip.progress))
  const toWall = flip.from === 0
  return {
    t,
    land: toWall ? 1 - t : t,
    wall: toWall ? t : 1 - t,
  }
}

export function landMaterialProps(theme: MazeTheme) {
  return {
    color: theme.land,
    roughness: theme.landRoughness,
    metalness: theme.landMetalness,
    emissive: theme.landEmissive,
    emissiveIntensity: theme.landEmissiveIntensity,
  }
}

export function wallMaterialProps(theme: MazeTheme, transparent = false) {
  return {
    color: theme.wall,
    roughness: theme.wallRoughness,
    metalness: theme.wallMetalness,
    emissive: theme.wallEmissive,
    emissiveIntensity: theme.wallEmissiveIntensity,
    transparent,
    opacity: transparent ? 0.72 : 1,
  }
}
