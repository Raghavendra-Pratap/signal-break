import { defaultHintMode } from './cases'
import { decodeMatrix } from './qrDecode'
import { cloneMatrix, findSpawn, hammingDistance, matrixFromText } from './qrMatrix'
import type { CaseSession, Matrix, SignalCase } from './types'
import { hintKey } from './types'

function makeHintSet(coords: Array<[number, number]>): Record<string, true> {
  const set: Record<string, true> = {}
  for (const [x, z] of coords) set[hintKey(x, z)] = true
  return set
}

function diffCoords(a: Matrix, b: Matrix): Array<[number, number]> {
  const coords: Array<[number, number]> = []
  for (let z = 0; z < a.length; z++) {
    for (let x = 0; x < a[z].length; x++) {
      if (a[z][x] !== b[z][x]) coords.push([x, z])
    }
  }
  return coords
}

/** Shuffle in place (Fisher–Yates). */
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * Damage a clean matrix until it no longer decodes as `text`.
 * Ensures at least one land cell remains for spawn when possible.
 */
export function generateDamageUntilBroken(
  clean: Matrix,
  text: string,
  ratio: number,
): { matrix: Matrix; coords: Array<[number, number]> } {
  const size = clean.length
  const coords: Array<[number, number]> = []
  for (let z = 0; z < size; z++) {
    for (let x = 0; x < size; x++) coords.push([x, z])
  }
  shuffle(coords)

  let count = Math.max(1, Math.round(size * size * ratio))
  let chosen = coords.slice(0, count)
  const damaged = cloneMatrix(clean)
  for (const [x, z] of chosen) {
    damaged[z][x] = damaged[z][x] === 1 ? 0 : 1
  }

  let tries = 0
  while (decodeMatrix(damaged) === text && tries < 40 && chosen.length < coords.length) {
    const extra = coords[chosen.length]
    chosen = [...chosen, extra]
    damaged[extra[1]][extra[0]] = damaged[extra[1]][extra[0]] === 1 ? 0 : 1
    tries++
  }

  const hasLand = damaged.some((row) => row.some((cell) => cell === 0))
  if (!hasLand) {
    const spawn = findSpawn(clean)
    damaged[spawn.z][spawn.x] = 0
  }

  return { matrix: damaged, coords: chosen }
}

export function createCaseSession(caseDef: SignalCase): CaseSession {
  const original = matrixFromText(caseDef.text, caseDef.ec, caseDef.typeNumber)
  const size = original.length
  const hintMode = defaultHintMode(caseDef)

  let initialWorking = cloneMatrix(original)
  let target: Matrix | null = null
  let par: number | null = null
  let hintSet: Record<string, true> = {}

  if (caseDef.mode === 'hijack' && caseDef.target) {
    target = matrixFromText(caseDef.target, caseDef.ec, caseDef.typeNumber)
    par = hammingDistance(original, target)
    hintSet = makeHintSet(diffCoords(original, target))
  } else if (caseDef.mode === 'restore') {
    const damage = generateDamageUntilBroken(original, caseDef.text, caseDef.damageRatio ?? 0.2)
    initialWorking = damage.matrix
    target = cloneMatrix(original)
    par = damage.coords.length
    hintSet = makeHintSet(damage.coords)
  }

  const spawn = findSpawn(initialWorking)

  return {
    caseDef,
    size,
    original,
    initialWorking,
    target,
    spawn,
    par,
    hintSet,
    hintRevealed: hintMode === 'full',
  }
}

export function winTextFor(caseDef: SignalCase): string | null {
  if (caseDef.mode === 'hijack') return caseDef.target ?? null
  if (caseDef.mode === 'restore') return caseDef.text
  return null
}
