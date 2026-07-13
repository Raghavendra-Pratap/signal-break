import { casesForMode, DISCIPLINE_MODES } from './cases'
import type { DisciplineMode, EcLevel, HintMode, SignalCase } from './types'

const EC_RAMP: EcLevel[] = ['L', 'L', 'M', 'M', 'Q', 'Q', 'H']

const SURVIVE_PHRASES = [
  'HELLO FIELD',
  'SIGNAL CHECK',
  'KEEP ALIVE',
  'NOISE FLOOR',
  'CARRIER WAVE',
  'PACKET SAFE',
  'EDGE CASE',
  'BUFFER FULL',
  'STATIC HOLD',
  'READOUT OK',
]

const BREAK_PHRASES = [
  'SHORT FUSE',
  'KILL SWITCH',
  'SOFT FAIL',
  'DROP LINK',
  'ZERO FRAME',
  'DEAD AIR',
  'CUT FEED',
  'NULL BURST',
]

const HIJACK_PAIRS: Array<[string, string]> = [
  ['CATS RULE', 'DOGS RULE'],
  ['OPEN GATE', 'SHUT GATE'],
  ['SAFE MODE', 'RISK MODE'],
  ['BLUE TEAM', 'RED TEAM'],
  ['DAY SHIFT', 'NIGHT SHIFT'],
  ['NORTH DOCK', 'SOUTH DOCK'],
  ['PASS CODE', 'FAIL CODE'],
  ['TRUE FLAG', 'FALSE FLAG'],
  ['LEFT LANE', 'RIGHT LANE'],
  ['WARM START', 'COLD START'],
]

const RESTORE_PHRASES = [
  'RECOVER THIS',
  'LOST PACKET',
  'FIX THE GRID',
  'REBUILD LINK',
  'SAVE FRAME',
  'RESTORE MAP',
  'MEND SIGNAL',
  'PATCH HOLE',
]

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function modeOrdinal(mode: DisciplineMode): number {
  return DISCIPLINE_MODES.indexOf(mode)
}

function pick<T>(rng: () => number, list: T[]): T {
  return list[Math.floor(rng() * list.length) % list.length]
}

function ecForLevel(levelIndex: number): EcLevel {
  const ramp = Math.min(levelIndex, EC_RAMP.length - 1)
  // After ramp, bias toward higher EC
  if (levelIndex >= EC_RAMP.length) {
    const extras: EcLevel[] = ['M', 'Q', 'H', 'H']
    return extras[(levelIndex - EC_RAMP.length) % extras.length]
  }
  return EC_RAMP[ramp]
}

function typeForLevel(levelIndex: number): number {
  // Grow slowly; 0 = auto for early generated, then 2..8
  if (levelIndex < 6) return 0
  return Math.min(8, 2 + Math.floor((levelIndex - 6) / 2))
}

function proceduralId(mode: DisciplineMode, levelIndex: number): number {
  return 1000 + modeOrdinal(mode) * 10000 + levelIndex
}

function buildProcedural(mode: DisciplineMode, levelIndex: number): SignalCase {
  const rng = mulberry32(modeOrdinal(mode) * 7919 + levelIndex * 104729 + 42)
  const ec = ecForLevel(levelIndex)
  const typeNumber = typeForLevel(levelIndex)
  const id = proceduralId(mode, levelIndex)
  const n = levelIndex + 1

  if (mode === 'survive') {
    const base = pick(rng, SURVIVE_PHRASES)
    const text = levelIndex >= 8 ? `${base} ${n}` : base
    return {
      id,
      mode,
      code: `GEN S${String(n).padStart(2, '0')}`,
      title: `Field Pulse ${n}`,
      ec,
      typeNumber,
      text,
      briefing: `Generated Survive drill #${n}. EC ${ec}. Push damage while the readout holds.`,
    }
  }

  if (mode === 'break') {
    const base = pick(rng, BREAK_PHRASES)
    const text = levelIndex >= 6 ? `${base} ${n}` : base
    return {
      id,
      mode,
      code: `GEN K${String(n).padStart(2, '0')}`,
      title: `Sever Point ${n}`,
      ec,
      typeNumber,
      text,
      briefing: `Generated Kill Shot #${n}. EC ${ec}. Drop the signal with as few flips as you can.`,
    }
  }

  if (mode === 'hijack') {
    const [text, target] = pick(rng, HIJACK_PAIRS)
    const hintMode: HintMode =
      levelIndex < 4 ? 'full' : levelIndex < 8 ? 'toggle' : 'none'
    return {
      id,
      mode,
      code: `GEN H${String(n).padStart(2, '0')}`,
      title: `Retune ${n}`,
      ec,
      typeNumber: typeNumber === 0 ? 3 : Math.max(3, typeNumber),
      text,
      target,
      hintMode,
      briefing: `Generated Hijack #${n}. Rewrite the scan from “${text}” to “${target}”.`,
    }
  }

  // restore
  const text = pick(rng, RESTORE_PHRASES)
  const damageRatio = Math.min(0.28, 0.12 + levelIndex * 0.015)
  const hintMode: HintMode = levelIndex < 5 ? 'toggle' : 'none'
  return {
    id,
    mode,
    code: `GEN C${String(n).padStart(2, '0')}`,
    title: `Cold File ${n}`,
    ec,
    typeNumber,
    text,
    damageRatio,
    hintMode,
    briefing: `Generated Cold Case #${n}. Damage ratio ~${(damageRatio * 100).toFixed(0)}%. Reconstruct the original.`,
  }
}

/** Authored cases for a mode, then endless procedural levels. */
export function generateDisciplineCase(mode: DisciplineMode, levelIndex: number): SignalCase {
  const bank = casesForMode(mode)
  if (levelIndex < bank.length) return bank[levelIndex]
  return buildProcedural(mode, levelIndex)
}

export function authoredDisciplineCount(mode: DisciplineMode): number {
  return casesForMode(mode).length
}

/** Resolve the case for the current track index (campaign / tutorial / discipline). */
export function caseForTrackIndex(
  kind: 'campaign' | 'discipline' | 'tutorial',
  levelIndex: number,
  mode?: DisciplineMode,
): SignalCase | null {
  if (kind === 'discipline' && mode) return generateDisciplineCase(mode, levelIndex)
  return null
}
