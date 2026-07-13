import type {
  CaseMode,
  DisciplineMode,
  DisciplineStats,
  EcLevel,
  HintMode,
  PlayTrack,
  SignalCase,
} from './types'

export const EC_MAX: Record<EcLevel, number> = {
  L: 7,
  M: 15,
  Q: 25,
  H: 30,
}

export const MAX_CAMPAIGN_STARS = 30

export const DISCIPLINE_MODES: DisciplineMode[] = ['survive', 'hijack', 'break', 'restore']

export const DISCIPLINE_META: Record<
  DisciplineMode,
  { title: string; blurb: string; badge: string }
> = {
  survive: {
    title: 'Survive',
    badge: 'survive',
    blurb: 'Push damage while the code still reads. Bank your score at the edge.',
  },
  hijack: {
    title: 'Hijack',
    badge: 'hijack',
    blurb: 'Retune modules until the scanner reads a different message.',
  },
  break: {
    title: 'Kill Shot',
    badge: 'break',
    blurb: 'Drop the signal with as few flips as possible.',
  },
  restore: {
    title: 'Cold Case',
    badge: 'restore',
    blurb: 'A damaged code arrives. Reconstruct the original reading.',
  },
}

/** Signal Break LEVELS — source of truth for the campaign. */
export const SIGNAL_CASES: SignalCase[] = [
  {
    id: 1,
    mode: 'survive',
    code: 'CASE 01',
    title: 'First Contact',
    ec: 'L',
    typeNumber: 0,
    text: 'HELLO WORLD',
    briefing: 'Baseline read. Low correction budget — the format was never built to take a hit.',
  },
  {
    id: 2,
    mode: 'hijack',
    code: 'CASE 02',
    title: 'Copycat',
    ec: 'L',
    typeNumber: 3,
    text: 'CATS RULE',
    target: 'DOGS RULE',
    hintMode: 'full',
    briefing: 'Same length, same shout. Retune the pattern until the scanner reads the other name.',
  },
  {
    id: 3,
    mode: 'survive',
    code: 'CASE 03',
    title: 'Static Storm',
    ec: 'M',
    typeNumber: 0,
    text: 'SIGNAL INTEGRITY TEST',
    briefing: 'Mid correction budget. More room to tear before the message gives out.',
  },
  {
    id: 4,
    mode: 'hijack',
    code: 'CASE 04',
    title: 'Switcheroo',
    ec: 'M',
    typeNumber: 3,
    text: 'OPEN THE VAULT',
    target: 'CLOSE THE VAULT',
    hintMode: 'toggle',
    briefing: 'The diff map is classified. Request it if you need it — it will cost you.',
  },
  {
    id: 5,
    mode: 'survive',
    code: 'CASE 05',
    title: 'Total Corruption',
    ec: 'Q',
    typeNumber: 0,
    text: 'MAXIMUM TOLERANCE FIELD TEST',
    briefing: 'High correction budget. This one is built to survive real damage — see how much.',
  },
  {
    id: 6,
    mode: 'hijack',
    code: 'CASE 06',
    title: 'Ghost Signal',
    ec: 'Q',
    typeNumber: 4,
    text: 'SYSTEM IS SECURE',
    target: 'SYSTEM IS BREACHED',
    hintMode: 'none',
    briefing: 'No diff map. No net. Read the pattern yourself and find where it has to give.',
  },
  {
    id: 7,
    mode: 'break',
    code: 'CASE 07',
    title: 'Kill Shot',
    ec: 'L',
    typeNumber: 0,
    text: 'SHORT FUSE',
    briefing:
      'Same forgiving budget as Case 01 — but the job is to drop the signal, not save it. Find the single point of failure.',
  },
  {
    id: 8,
    mode: 'restore',
    code: 'CASE 08',
    title: 'Cold Case',
    ec: 'M',
    typeNumber: 0,
    text: 'RECOVER THIS MESSAGE',
    damageRatio: 0.2,
    hintMode: 'toggle',
    briefing:
      'This one arrived already damaged. Reconstruct the original reading using no more corrections than the damage requires.',
  },
  {
    id: 9,
    mode: 'hijack',
    code: 'CASE 09',
    title: 'Long Con',
    ec: 'Q',
    typeNumber: 4,
    text: 'THE SHIPMENT ARRIVES FRIDAY',
    target: 'THE SHIPMENT ARRIVES MONDAY',
    hintMode: 'none',
    briefing: 'Longer message, no map, same tight budget. Everything Case 06 taught you, at full length.',
  },
  {
    id: 10,
    mode: 'survive',
    code: 'CASE 10',
    title: 'Last Stand',
    ec: 'H',
    typeNumber: 0,
    text: 'THIS ONE WAS BUILT TO TAKE A BEATING',
    briefing: 'Maximum correction budget. This is as much punishment as the spec allows for — see how close you can get.',
  },
]

/**
 * Extra authored cases for discipline banks only (not in the mixed campaign).
 * Ensures each discipline has at least 5 bank levels before procedural refill.
 */
export const DISCIPLINE_BANK_EXTRAS: SignalCase[] = [
  {
    id: 11,
    mode: 'survive',
    code: 'BANK S05',
    title: 'Margin Call',
    ec: 'H',
    typeNumber: 0,
    text: 'HOLD THE LINE UNDER FIRE',
    briefing: 'Fifth Survive bank drill. High EC — see how close you can press the cushion.',
  },
  {
    id: 12,
    mode: 'hijack',
    code: 'BANK H05',
    title: 'Alias Swap',
    ec: 'M',
    typeNumber: 3,
    text: 'AGENT NORTH',
    target: 'AGENT SOUTH',
    hintMode: 'toggle',
    briefing: 'Fifth Hijack bank drill. Same length, opposite heading — retune with care.',
  },
  {
    id: 13,
    mode: 'break',
    code: 'BANK K02',
    title: 'Hair Trigger',
    ec: 'M',
    typeNumber: 0,
    text: 'LIVE WIRE',
    briefing: 'Mid EC Kill Shot. Find a fragile module before the budget forgives you.',
  },
  {
    id: 14,
    mode: 'break',
    code: 'BANK K03',
    title: 'Soft Target',
    ec: 'L',
    typeNumber: 0,
    text: 'THIN ICE',
    briefing: 'Low EC again — but a different payload. Practice the one-flip instinct.',
  },
  {
    id: 15,
    mode: 'break',
    code: 'BANK K04',
    title: 'Hard Seal',
    ec: 'Q',
    typeNumber: 0,
    text: 'ARMORED LINK',
    briefing: 'Quartile correction. Dropping this signal takes precision, not spray.',
  },
  {
    id: 16,
    mode: 'break',
    code: 'BANK K05',
    title: 'Blackout',
    ec: 'H',
    typeNumber: 0,
    text: 'FORTRESS CHANNEL',
    briefing: 'High EC Kill Shot bank finale. The fewest flips still win.',
  },
  {
    id: 17,
    mode: 'restore',
    code: 'BANK C02',
    title: 'Scratched Plate',
    ec: 'L',
    typeNumber: 0,
    text: 'LIGHT DAMAGE',
    damageRatio: 0.14,
    hintMode: 'toggle',
    briefing: 'Light corruption, low EC. Reconstruct with a tight move budget.',
  },
  {
    id: 18,
    mode: 'restore',
    code: 'BANK C03',
    title: 'Smudged Label',
    ec: 'M',
    typeNumber: 0,
    text: 'WAREHOUSE TAG',
    damageRatio: 0.18,
    hintMode: 'toggle',
    briefing: 'Moderate damage. Diff map available if you need it.',
  },
  {
    id: 19,
    mode: 'restore',
    code: 'BANK C04',
    title: 'Burned Frame',
    ec: 'Q',
    typeNumber: 0,
    text: 'ARCHIVE COPY',
    damageRatio: 0.22,
    hintMode: 'none',
    briefing: 'Heavier damage, no map. Trust the original pattern in your head.',
  },
  {
    id: 20,
    mode: 'restore',
    code: 'BANK C05',
    title: 'Deep Freeze',
    ec: 'H',
    typeNumber: 0,
    text: 'COLD STORAGE VAULT',
    damageRatio: 0.25,
    hintMode: 'none',
    briefing: 'Bank finale for Cold Case. High EC and thick damage — restore clean.',
  },
]

export function casesForMode(mode: DisciplineMode): SignalCase[] {
  return [...SIGNAL_CASES, ...DISCIPLINE_BANK_EXTRAS].filter((c) => c.mode === mode)
}

export function getCaseByIndex(index: number): SignalCase {
  return SIGNAL_CASES[index]
}

export function getCaseIndex(id: number): number {
  return SIGNAL_CASES.findIndex((c) => c.id === id)
}

export function modeLabel(mode: CaseMode): string {
  if (mode === 'break') return 'Kill Shot'
  if (mode === 'restore') return 'Cold Case'
  if (mode === 'tutorial') return 'Tutorial'
  return mode
}

/** Level label inside a discipline track (Survive 01, Kill Shot 02, …). */
export function disciplineLevelCode(mode: DisciplineMode, index: number): string {
  const prefix =
    mode === 'survive'
      ? 'SURVIVE'
      : mode === 'hijack'
        ? 'HIJACK'
        : mode === 'break'
          ? 'KILL SHOT'
          : 'COLD CASE'
  return `${prefix} ${String(index + 1).padStart(2, '0')}`
}

/** Case code shown in HUD / results — campaign keeps CASE nn; discipline uses track order. */
export function displayCaseCode(
  caseDef: SignalCase,
  track: PlayTrack,
  levelIndex: number,
): string {
  if (track.kind === 'discipline') return disciplineLevelCode(track.mode, levelIndex)
  return caseDef.code
}

export function defaultHintMode(caseDef: SignalCase): HintMode {
  return caseDef.hintMode ?? 'none'
}

export function defaultDisciplineUnlocked(): Record<DisciplineMode, number> {
  return { survive: 1, hijack: 1, break: 1, restore: 1 }
}

export function emptyDisciplineStats(): DisciplineStats {
  return { lastPoints: 0, bestPoints: 0, lastStars: 0, bestStars: 0, depth: 0 }
}

export function defaultDisciplineStats(): Record<DisciplineMode, DisciplineStats> {
  return {
    survive: emptyDisciplineStats(),
    hijack: emptyDisciplineStats(),
    break: emptyDisciplineStats(),
    restore: emptyDisciplineStats(),
  }
}
