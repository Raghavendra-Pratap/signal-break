import type { CharacterConfig } from '../characters'

export type FirstPersonLimbShape = 'box'

export interface FirstPersonPalette {
  skin: number
  primary: number
  secondary: number
  accent: number
  limbShape: FirstPersonLimbShape
  showFingers: boolean
  skinMetalness: number
  primaryMetalness: number
}

export function getFirstPersonPalette(character: CharacterConfig): FirstPersonPalette {
  const { palette } = character.build
  return {
    skin: palette.skin,
    primary: palette.primary,
    secondary: palette.secondary,
    accent: Number.parseInt(character.accent.replace('#', ''), 16),
    limbShape: 'box',
    showFingers: false,
    skinMetalness: 0.04,
    primaryMetalness: 0.05,
  }
}
