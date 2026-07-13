import { cloneMatrix, diffCount, findSpawn } from './qrMatrix'
import type { CaseSession, Cell, Matrix, SignalCase } from './types'
import { hintKey } from './types'

/** Tutorial step A — hand-built practice maze (not a real QR). */
export const TUTORIAL_PRACTICE_CASE: SignalCase = {
  id: 901,
  mode: 'tutorial',
  code: 'TRAIN 01',
  title: 'Boot Camp',
  ec: 'L',
  typeNumber: 0,
  text: 'PRACTICE',
  hintMode: 'full',
  briefing:
    'Not a real QR — just the maze. Walk with WASD, face a highlighted tile, flip it with Space or click. Flip all marked modules, then complete training.',
}

/** Tutorial step B — compact Survive trainer (smaller than a real QR). */
export const TUTORIAL_MINI_CASE: SignalCase = {
  id: 902,
  mode: 'survive',
  code: 'TRAIN 02',
  title: 'First Flip',
  ec: 'L',
  typeNumber: 1,
  text: 'HI',
  briefing:
    'A pocket training symbol — same Survive rules as a real QR, on an 11×11 grid. Flip a few modules, keep the readout on HI, then lock in.',
}

/**
 * 7×7 practice yard:
 * - Border walls, open interior paths
 * - Three highlighted modules the trainee must flip
 */
function buildPracticeMatrix(): {
  matrix: Matrix
  required: Array<[number, number]>
  spawn: { x: number; z: number }
} {
  const size = 7
  const matrix: Matrix = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => 0 as Cell),
  )

  for (let i = 0; i < size; i++) {
    matrix[0][i] = 1
    matrix[size - 1][i] = 1
    matrix[i][0] = 1
    matrix[i][size - 1] = 1
  }
  matrix[size - 1][3] = 0

  matrix[2][2] = 1
  matrix[2][4] = 1
  matrix[4][3] = 1

  const required: Array<[number, number]> = [
    [3, 2],
    [2, 3],
    [4, 4],
  ]

  return { matrix, required, spawn: { x: 3, z: 5 } }
}

/** Mini finder (3×3 bulls-eye) — QR-flavored, not a full finder. */
function stampMiniFinder(matrix: Matrix, ox: number, oz: number) {
  for (let z = 0; z < 3; z++) {
    for (let x = 0; x < 3; x++) {
      const edge = z === 0 || z === 2 || x === 0 || x === 2
      matrix[oz + z][ox + x] = edge || (z === 1 && x === 1) ? 1 : 0
    }
  }
}

/**
 * 11×11 pocket symbol with three corner marks and a sparse data field.
 * Walkable land remains so Survive training stays comfortable.
 */
function buildMiniMatrix(): Matrix {
  const size = 11
  const matrix: Matrix = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => 0 as Cell),
  )

  stampMiniFinder(matrix, 0, 0)
  stampMiniFinder(matrix, size - 3, 0)
  stampMiniFinder(matrix, 0, size - 3)

  for (let i = 3; i < size - 3; i++) {
    matrix[1][i] = i % 2 === 0 ? 1 : 0
    matrix[i][1] = i % 2 === 0 ? 1 : 0
  }

  const dark: Array<[number, number]> = [
    [4, 3],
    [6, 3],
    [8, 4],
    [3, 5],
    [5, 5],
    [7, 5],
    [4, 7],
    [6, 7],
    [8, 7],
    [5, 8],
    [7, 9],
    [9, 5],
    [9, 8],
  ]
  for (const [x, z] of dark) matrix[z][x] = 1

  return matrix
}

export function createTutorialPracticeSession(): CaseSession {
  const { matrix, required, spawn } = buildPracticeMatrix()
  const hintSet: Record<string, true> = {}
  for (const [x, z] of required) hintSet[hintKey(x, z)] = true

  return {
    caseDef: TUTORIAL_PRACTICE_CASE,
    size: matrix.length,
    original: matrix.map((row) => row.slice()) as Matrix,
    initialWorking: matrix.map((row) => row.slice()) as Matrix,
    target: null,
    spawn,
    par: required.length,
    hintSet,
    hintRevealed: true,
    isTutorialPractice: true,
  }
}

export function createTutorialMiniSession(): CaseSession {
  const matrix = buildMiniMatrix()
  const spawn = findSpawn(matrix)
  return {
    caseDef: TUTORIAL_MINI_CASE,
    size: matrix.length,
    original: cloneMatrix(matrix),
    initialWorking: cloneMatrix(matrix),
    target: null,
    spawn,
    par: null,
    hintSet: {},
    hintRevealed: false,
    isTutorialMini: true,
  }
}

/**
 * Simulated Survive decode for the pocket trainer.
 * Stays on HI while damage is under ~L-level budget; then drops.
 */
export function decodeTutorialMini(grid: Matrix, session: CaseSession): string | null {
  if (!session.isTutorialMini) return null
  const total = session.size * session.size
  const diffs = diffCount(grid, session.original)
  const budget = Math.max(2, Math.floor(total * 0.07))
  if (diffs <= budget) return session.caseDef.text
  return null
}

/** True when every highlighted practice cell differs from the original. */
export function tutorialPracticeComplete(grid: Matrix, session: CaseSession): boolean {
  if (!session.isTutorialPractice) return false
  for (const key of Object.keys(session.hintSet)) {
    const [xs, zs] = key.split(',')
    const x = Number(xs)
    const z = Number(zs)
    if (grid[z]?.[x] === session.original[z]?.[x]) return false
  }
  return Object.keys(session.hintSet).length > 0
}

export function countTutorialPracticeFlips(grid: Matrix, session: CaseSession): number {
  let n = 0
  for (const key of Object.keys(session.hintSet)) {
    const [xs, zs] = key.split(',')
    const x = Number(xs)
    const z = Number(zs)
    if (grid[z]?.[x] !== session.original[z]?.[x]) n++
  }
  return n
}
