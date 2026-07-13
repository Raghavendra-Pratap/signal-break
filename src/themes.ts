export type MazeThemeId = 'meadow' | 'neon' | 'desert' | 'winter' | 'volcanic'

export interface MazeTheme {
  id: MazeThemeId
  label: string
  sky: string
  fog: string
  ambientIntensity: number
  sunIntensity: number
  sunPosition: [number, number, number]
  hemisphereSky: string
  hemisphereGround: string
  hemisphereIntensity: number
  land: string
  landRoughness: number
  landEmissive: string
  landEmissiveIntensity: number
  landMetalness: number
  wall: string
  wallRoughness: number
  wallMetalness: number
  wallEmissive: string
  wallEmissiveIntensity: number
  aerialLand: string
  aerialWall: string
  /** Player marker on the aerial minimap. */
  aerialPlayer: string
  /** Hint / flip-target marker on the aerial minimap. */
  aerialHint: string
  character: {
    skin: string
    shirt: string
    shirtDark: string
    pants: string
    shoe: string
  }
  uiAccent: string
  /** Dark scene palettes (neon, volcanic) — light mode uses a bright studio sky instead. */
  isDarkPalette?: boolean
}

export const MAZE_THEMES: MazeTheme[] = [
  {
    id: 'meadow',
    label: 'Meadow',
    sky: '#87b8de',
    fog: '#a8d4f0',
    ambientIntensity: 0.5,
    sunIntensity: 1.15,
    sunPosition: [8, 14, 6],
    hemisphereSky: '#dff3ff',
    hemisphereGround: '#4a6b38',
    hemisphereIntensity: 0.5,
    land: '#c9b896',
    landRoughness: 0.92,
    landEmissive: '#000000',
    landEmissiveIntensity: 0,
    landMetalness: 0,
    wall: '#3d6b32',
    wallRoughness: 0.86,
    wallMetalness: 0,
    wallEmissive: '#000000',
    wallEmissiveIntensity: 0,
    aerialLand: '#c9b896',
    aerialWall: '#3d6b32',
    aerialPlayer: '#ff5c2b',
    aerialHint: '#1e6bff',
    character: {
      skin: '#ddb892',
      shirt: '#4a6fa5',
      shirtDark: '#3d5f8f',
      pants: '#2c3440',
      shoe: '#1a1d22',
    },
    uiAccent: '#5ec8ff',
  },
  {
    id: 'neon',
    label: 'Neon QR',
    sky: '#0a0614',
    fog: '#1a1030',
    ambientIntensity: 0.35,
    sunIntensity: 0.55,
    sunPosition: [4, 10, -2],
    hemisphereSky: '#2b1a55',
    hemisphereGround: '#0c0818',
    hemisphereIntensity: 0.65,
    land: '#2e2650',
    landRoughness: 0.4,
    landEmissive: '#5a3d9a',
    landEmissiveIntensity: 0.2,
    landMetalness: 0.12,
    wall: '#00e5ff',
    wallRoughness: 0.25,
    wallMetalness: 0.15,
    wallEmissive: '#00b8d4',
    wallEmissiveIntensity: 0.55,
    aerialLand: '#2e2650',
    aerialWall: '#00e5ff',
    aerialPlayer: '#ff5c2b',
    aerialHint: '#ffe600',
    character: {
      skin: '#f0c8e8',
      shirt: '#7b2ff7',
      shirtDark: '#5a1fd4',
      pants: '#14082a',
      shoe: '#0a0418',
    },
    uiAccent: '#00e5ff',
    isDarkPalette: true,
  },
  {
    id: 'desert',
    label: 'Desert',
    sky: '#e8a86a',
    fog: '#f0c090',
    ambientIntensity: 0.62,
    sunIntensity: 1.35,
    sunPosition: [12, 8, 4],
    hemisphereSky: '#ffe8c8',
    hemisphereGround: '#b8864a',
    hemisphereIntensity: 0.55,
    land: '#e8c98a',
    landRoughness: 0.95,
    landEmissive: '#000000',
    landEmissiveIntensity: 0,
    landMetalness: 0,
    wall: '#c4783a',
    wallRoughness: 0.9,
    wallMetalness: 0,
    wallEmissive: '#000000',
    wallEmissiveIntensity: 0,
    aerialLand: '#e8c98a',
    aerialWall: '#c4783a',
    aerialPlayer: '#1e6bff',
    aerialHint: '#1e6bff',
    character: {
      skin: '#d4a574',
      shirt: '#c45c3e',
      shirtDark: '#a84830',
      pants: '#6b4423',
      shoe: '#3d2817',
    },
    uiAccent: '#ffb347',
  },
  {
    id: 'winter',
    label: 'Winter',
    sky: '#c8dff5',
    fog: '#dceaf8',
    ambientIntensity: 0.72,
    sunIntensity: 0.95,
    sunPosition: [6, 12, 8],
    hemisphereSky: '#eef6ff',
    hemisphereGround: '#8aa8c8',
    hemisphereIntensity: 0.6,
    land: '#e8f0f8',
    landRoughness: 0.75,
    landEmissive: '#000000',
    landEmissiveIntensity: 0,
    landMetalness: 0,
    wall: '#7eb0d8',
    wallRoughness: 0.35,
    wallMetalness: 0.05,
    wallEmissive: '#b8d8f0',
    wallEmissiveIntensity: 0.08,
    aerialLand: '#e8f0f8',
    aerialWall: '#7eb0d8',
    aerialPlayer: '#ff5c2b',
    aerialHint: '#ff5c2b',
    character: {
      skin: '#e8d0c0',
      shirt: '#4a6a8a',
      shirtDark: '#3a5570',
      pants: '#2a3848',
      shoe: '#1a2430',
    },
    uiAccent: '#8ec8ff',
  },
  {
    id: 'volcanic',
    label: 'Volcanic',
    sky: '#1a0a08',
    fog: '#2a1410',
    ambientIntensity: 0.28,
    sunIntensity: 0.85,
    sunPosition: [-6, 10, 2],
    hemisphereSky: '#4a1810',
    hemisphereGround: '#120806',
    hemisphereIntensity: 0.5,
    land: '#4a3830',
    landRoughness: 0.82,
    landEmissive: '#7a3820',
    landEmissiveIntensity: 0.14,
    landMetalness: 0.06,
    wall: '#8b2500',
    wallRoughness: 0.7,
    wallMetalness: 0.1,
    wallEmissive: '#ff4500',
    wallEmissiveIntensity: 0.35,
    aerialLand: '#4a3830',
    aerialWall: '#8b2500',
    aerialPlayer: '#ff5c2b',
    aerialHint: '#5ec8ff',
    character: {
      skin: '#c89070',
      shirt: '#4a3028',
      shirtDark: '#3a2420',
      pants: '#1a1010',
      shoe: '#0a0808',
    },
    uiAccent: '#ff6b35',
    isDarkPalette: true,
  },
]

export const MAZE_THEME_IDS = MAZE_THEMES.map((t) => t.id)

export function getMazeTheme(id: MazeThemeId): MazeTheme {
  return MAZE_THEMES.find((t) => t.id === id) ?? MAZE_THEMES[0]
}

export function nextMazeTheme(id: MazeThemeId): MazeThemeId {
  const index = MAZE_THEME_IDS.indexOf(id)
  return MAZE_THEME_IDS[(index + 1) % MAZE_THEME_IDS.length]
}
