import type { MazeThemeId } from './themes'

export type MazeEnvironmentId = 'gallery' | 'garden' | 'hologram' | 'temple' | 'blocks'

export interface MazeEnvironment {
  id: MazeEnvironmentId
  label: string
  blurb: string
  defaultThemeId: MazeThemeId
}

export const MAZE_ENVIRONMENTS: MazeEnvironment[] = [
  {
    id: 'gallery',
    label: 'QR Gallery',
    blurb: 'Polished floors and slim marble pillars — like walking through a museum.',
    defaultThemeId: 'winter',
  },
  {
    id: 'garden',
    label: 'Botanical',
    blurb: 'Stepping stones and round hedges in a landscaped garden maze.',
    defaultThemeId: 'meadow',
  },
  {
    id: 'hologram',
    label: 'Holo Grid',
    blurb: 'Floating panels and vertical light walls in a cyber space.',
    defaultThemeId: 'neon',
  },
  {
    id: 'temple',
    label: 'Sand Temple',
    blurb: 'Hex stone paths and carved columns in an ancient courtyard.',
    defaultThemeId: 'desert',
  },
  {
    id: 'blocks',
    label: 'Blocks',
    blurb: 'Classic chunky voxel tiles (the original look).',
    defaultThemeId: 'meadow',
  },
]

export const MAZE_ENVIRONMENT_IDS = MAZE_ENVIRONMENTS.map((e) => e.id)

export function getMazeEnvironment(id: MazeEnvironmentId): MazeEnvironment {
  return MAZE_ENVIRONMENTS.find((e) => e.id === id) ?? MAZE_ENVIRONMENTS[0]
}

export function nextMazeEnvironment(id: MazeEnvironmentId): MazeEnvironmentId {
  const index = MAZE_ENVIRONMENT_IDS.indexOf(id)
  return MAZE_ENVIRONMENT_IDS[(index + 1) % MAZE_ENVIRONMENT_IDS.length]
}
