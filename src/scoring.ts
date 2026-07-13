import { EC_MAX } from './cases'
import type { CaseMode, CaseResult, EcLevel, Matrix, SignalCase } from './types'

export function scoreSurvive(
  diffs: number,
  totalModules: number,
  ec: EcLevel,
): CaseResult {
  const pct = totalModules === 0 ? 0 : (diffs / totalModules) * 100
  const maxPct = EC_MAX[ec]
  const ratio = maxPct === 0 ? 0 : pct / maxPct
  const stars = diffs === 0 ? 0 : ratio >= 0.9 ? 3 : ratio >= 0.5 ? 2 : 1
  return {
    stars,
    stat1: diffs,
    stat2: `${pct.toFixed(1)}%`,
    mode: 'survive',
  }
}

export function scoreBreak(diffs: number): CaseResult {
  const stars = diffs <= 1 ? 3 : diffs <= 3 ? 2 : 1
  return {
    stars,
    stat1: diffs,
    stat2: null,
    mode: 'break',
  }
}

export function scoreTargeted(
  diffs: number,
  par: number,
  mode: Extract<CaseMode, 'hijack' | 'restore'>,
  opts: { gaveUp: boolean; hintPenalty: boolean },
): CaseResult {
  let stars: number
  if (opts.gaveUp) {
    stars = 0
  } else {
    const ratio = diffs / Math.max(par, 1)
    stars = ratio <= 0.9 ? 3 : ratio <= 1.05 ? 2 : 1
    if (opts.hintPenalty && stars > 2) stars = 2
  }
  return {
    stars,
    stat1: diffs,
    stat2: par,
    mode,
  }
}

export function corruptionPercent(diffs: number, matrix: Matrix): number {
  const total = matrix.length * (matrix[0]?.length ?? 0)
  return total === 0 ? 0 : (diffs / total) * 100
}

const EC_WEIGHT: Record<EcLevel, number> = {
  L: 1,
  M: 1.25,
  Q: 1.5,
  H: 2,
}

/** Estimate QR side length from typeNumber (0 ≈ version 1). */
export function estimatedModuleSide(typeNumber: number): number {
  const v = typeNumber <= 0 ? 1 : typeNumber
  return 21 + 4 * (v - 1)
}

export function difficultyMultiplier(caseDef: SignalCase): number {
  const ec = EC_WEIGHT[caseDef.ec] ?? 1
  const size = estimatedModuleSide(caseDef.typeNumber)
  const sizeFactor = 1 + Math.max(0, size - 21) / 40
  return Math.round(ec * sizeFactor * 100) / 100
}

/** Run points = stars × difficulty (0 if no stars). */
export function runPoints(stars: number, caseDef: SignalCase): number {
  if (stars <= 0) return 0
  return Math.round(stars * difficultyMultiplier(caseDef) * 10) / 10
}

export function finalRank(totalStars: number): string {
  if (totalStars >= 26) return 'Signal Saboteur, First Class'
  if (totalStars >= 18) return 'Field-Certified Tamperer'
  if (totalStars >= 9) return 'Junior Inspector'
  return 'Trainee'
}

export function resultHeadline(stars: number): string {
  if (stars === 3) return 'Clean break.'
  if (stars === 0) return 'Case unresolved.'
  if (stars === 1) return 'Filed and closed.'
  return 'Solid work.'
}
