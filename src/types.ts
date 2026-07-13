export type Cell = 0 | 1 // 0 = land (walkable / light), 1 = wall (dark module)

export type Matrix = Cell[][]

export type EcLevel = 'L' | 'M' | 'Q' | 'H'

export type CaseMode = 'survive' | 'hijack' | 'break' | 'restore' | 'tutorial'

export type DisciplineMode = Exclude<CaseMode, 'tutorial'>

export type HintMode = 'full' | 'toggle' | 'none'

export type CampaignScreen = 'cover' | 'hub' | 'map' | 'play' | 'result' | 'final' | 'guide'

export type PlayTrack =
  | { kind: 'campaign' }
  | { kind: 'discipline'; mode: DisciplineMode }
  | { kind: 'tutorial' }

export interface SignalCase {
  id: number
  mode: CaseMode
  code: string
  title: string
  ec: EcLevel
  typeNumber: number
  text: string
  target?: string
  hintMode?: HintMode
  damageRatio?: number
  briefing: string
}

export interface CaseResult {
  stars: number
  stat1: number
  stat2: string | number | null
  mode: CaseMode
}

/** Per-discipline endless-run scoreboard. */
export interface DisciplineStats {
  lastPoints: number
  bestPoints: number
  lastStars: number
  bestStars: number
  /** Highest 1-based level index reached (cleared). */
  depth: number
}

/** Runtime session built when a case starts. */
export interface CaseSession {
  caseDef: SignalCase
  size: number
  original: Matrix
  /** Grid to restore on Reset (damaged for restore mode). */
  initialWorking: Matrix
  /** Target matrix for hijack/restore; null for survive/break. */
  target: Matrix | null
  spawn: { x: number; z: number }
  par: number | null
  hintSet: Record<string, true>
  hintRevealed: boolean
  /** Hand-built practice maze — no live QR decode win condition. */
  isTutorialPractice?: boolean
  /** Compact First Flip trainer — Survive rules with simulated decode. */
  isTutorialMini?: boolean
}

export type Direction = 'north' | 'south' | 'east' | 'west'

export const DIRECTION_DELTA: Record<Direction, { x: number; z: number }> = {
  north: { x: 0, z: -1 },
  south: { x: 0, z: 1 },
  east: { x: 1, z: 0 },
  west: { x: -1, z: 0 },
}

export function hintKey(x: number, z: number) {
  return `${x},${z}`
}
