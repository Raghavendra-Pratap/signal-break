import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import {
  SIGNAL_CASES,
  defaultDisciplineStats,
  defaultDisciplineUnlocked,
} from './cases'
import { createCaseSession } from './caseSession'
import { generateDisciplineCase } from './disciplineGen'
import { runPoints } from './scoring'
import {
  createTutorialMiniSession,
  createTutorialPracticeSession,
  TUTORIAL_MINI_CASE,
  TUTORIAL_PRACTICE_CASE,
} from './tutorial'
import type {
  CampaignScreen,
  CaseResult,
  CaseSession,
  DisciplineMode,
  DisciplineStats,
  PlayTrack,
  SignalCase,
} from './types'

const STORAGE_KEY = 'qr-maze-signal-break-v3'
const LEGACY_KEYS = ['qr-maze-signal-break-v2', 'qr-maze-signal-break-v1']

interface PersistedCampaign {
  unlocked: number
  results: Record<string, CaseResult>
  disciplineUnlocked: Record<DisciplineMode, number>
  disciplineStats: Record<DisciplineMode, DisciplineStats>
  tutorialDone: boolean
}

function loadPersisted(): PersistedCampaign {
  const defaults: PersistedCampaign = {
    unlocked: 1,
    results: {},
    disciplineUnlocked: defaultDisciplineUnlocked(),
    disciplineStats: defaultDisciplineStats(),
    tutorialDone: false,
  }
  try {
    let raw: string | null = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      for (const key of LEGACY_KEYS) {
        raw = localStorage.getItem(key)
        if (raw) break
      }
    }
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Partial<PersistedCampaign>
    const baseStats = defaultDisciplineStats()
    const mergedStats = { ...baseStats }
    if (parsed.disciplineStats) {
      for (const mode of Object.keys(baseStats) as DisciplineMode[]) {
        mergedStats[mode] = { ...baseStats[mode], ...parsed.disciplineStats[mode] }
      }
    }
    return {
      unlocked: typeof parsed.unlocked === 'number' ? parsed.unlocked : 1,
      results: parsed.results ?? {},
      disciplineUnlocked: {
        ...defaultDisciplineUnlocked(),
        ...(parsed.disciplineUnlocked ?? {}),
      },
      disciplineStats: mergedStats,
      tutorialDone: Boolean(parsed.tutorialDone),
    }
  } catch {
    return defaults
  }
}

function savePersisted(data: PersistedCampaign) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    /* ignore quota */
  }
}

function resolveCase(track: PlayTrack, index: number): SignalCase | null {
  if (track.kind === 'campaign') return SIGNAL_CASES[index] ?? null
  if (track.kind === 'discipline') return generateDisciplineCase(track.mode, index)
  if (index === 0) return TUTORIAL_PRACTICE_CASE
  if (index === 1) return TUTORIAL_MINI_CASE
  return null
}

function casesForTrack(track: PlayTrack): SignalCase[] {
  if (track.kind === 'campaign') return SIGNAL_CASES
  if (track.kind === 'tutorial') return [TUTORIAL_PRACTICE_CASE, TUTORIAL_MINI_CASE]
  // Discipline is endless — expose authored bank only for meta; play uses generateDisciplineCase.
  return []
}

function buildSession(track: PlayTrack, caseDef: SignalCase, index: number): CaseSession {
  if (track.kind === 'tutorial' && index === 0) return createTutorialPracticeSession()
  if (track.kind === 'tutorial' && index === 1) return createTutorialMiniSession()
  return createCaseSession(caseDef)
}

export interface CampaignState {
  screen: CampaignScreen
  track: PlayTrack
  activeCases: SignalCase[]
  activeCase: SignalCase | null
  levelIndex: number
  unlocked: number
  disciplineUnlocked: Record<DisciplineMode, number>
  disciplineStats: Record<DisciplineMode, DisciplineStats>
  results: Record<string, CaseResult>
  session: CaseSession | null
  lastResult: CaseResult | null
  lastRunPoints: number
  lastWasBest: boolean
  totalStars: number
  tutorialDone: boolean
  goCover: () => void
  goHub: () => void
  goMap: () => void
  goGuide: () => void
  goFinal: () => void
  startCampaign: () => void
  startDiscipline: (mode: DisciplineMode) => void
  startTutorial: () => void
  startLevel: (index: number) => void
  completeLevel: (result: CaseResult) => void
  advanceAfterResult: () => void
  exitPlay: () => void
  isLocked: (index: number) => boolean
}

const CampaignContext = createContext<CampaignState | null>(null)

export function CampaignProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadPersisted(), [])
  const [screen, setScreen] = useState<CampaignScreen>('cover')
  const [track, setTrack] = useState<PlayTrack>({ kind: 'campaign' })
  const [levelIndex, setLevelIndex] = useState(0)
  const [unlocked, setUnlocked] = useState(initial.unlocked)
  const [disciplineUnlocked, setDisciplineUnlocked] = useState(initial.disciplineUnlocked)
  const [disciplineStats, setDisciplineStats] = useState(initial.disciplineStats)
  const [results, setResults] = useState<Record<string, CaseResult>>(initial.results)
  const [tutorialDone, setTutorialDone] = useState(initial.tutorialDone)
  const [session, setSession] = useState<CaseSession | null>(null)
  const [activeCase, setActiveCase] = useState<SignalCase | null>(null)
  const [lastResult, setLastResult] = useState<CaseResult | null>(null)
  const [lastRunPoints, setLastRunPoints] = useState(0)
  const [lastWasBest, setLastWasBest] = useState(false)

  const activeCases = useMemo(() => casesForTrack(track), [track])

  const totalStars = useMemo(
    () =>
      Object.entries(results)
        .filter(([id]) => {
          const n = Number(id)
          return n >= 1 && n <= 10
        })
        .reduce((sum, [, r]) => sum + r.stars, 0),
    [results],
  )

  const persistAll = useCallback(
    (next: {
      unlocked?: number
      results?: Record<string, CaseResult>
      disciplineUnlocked?: Record<DisciplineMode, number>
      disciplineStats?: Record<DisciplineMode, DisciplineStats>
      tutorialDone?: boolean
    }) => {
      const payload: PersistedCampaign = {
        unlocked: next.unlocked ?? unlocked,
        results: next.results ?? results,
        disciplineUnlocked: next.disciplineUnlocked ?? disciplineUnlocked,
        disciplineStats: next.disciplineStats ?? disciplineStats,
        tutorialDone: next.tutorialDone ?? tutorialDone,
      }
      savePersisted(payload)
    },
    [disciplineStats, disciplineUnlocked, results, tutorialDone, unlocked],
  )

  const goCover = useCallback(() => {
    setSession(null)
    setScreen('cover')
  }, [])

  const goHub = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock()
    setSession(null)
    setScreen('hub')
  }, [])

  const goMap = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock()
    setSession(null)
    setTrack({ kind: 'campaign' })
    setScreen('map')
  }, [])

  const goGuide = useCallback(() => {
    setSession(null)
    setScreen('guide')
  }, [])

  const goFinal = useCallback(() => {
    setSession(null)
    setScreen('final')
  }, [])

  const exitPlay = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock()
    setSession(null)
    if (track.kind === 'campaign') setScreen('map')
    else setScreen('hub')
  }, [track.kind])

  const isLocked = useCallback(
    (index: number) => {
      if (track.kind === 'tutorial') return false
      if (track.kind === 'campaign') return index + 1 > unlocked
      return index + 1 > disciplineUnlocked[track.mode]
    },
    [disciplineUnlocked, track, unlocked],
  )

  const startLevel = useCallback(
    (index: number, nextTrack?: PlayTrack) => {
      const t = nextTrack ?? track
      const caseDef = resolveCase(t, index)
      if (!caseDef) return

      if (t.kind === 'campaign' && index + 1 > unlocked) return
      if (t.kind === 'discipline' && index + 1 > disciplineUnlocked[t.mode]) return

      if (nextTrack) setTrack(nextTrack)
      const next = buildSession(t, caseDef, index)
      setLevelIndex(index)
      setActiveCase(caseDef)
      setSession(next)
      setLastResult(null)
      setLastRunPoints(0)
      setLastWasBest(false)
      setScreen('play')
    },
    [disciplineUnlocked, track, unlocked],
  )

  const startCampaign = useCallback(() => {
    setTrack({ kind: 'campaign' })
    setSession(null)
    setScreen('map')
  }, [])

  const startDiscipline = useCallback(
    (mode: DisciplineMode) => {
      startLevel(0, { kind: 'discipline', mode })
    },
    [startLevel],
  )

  const startTutorial = useCallback(() => {
    startLevel(0, { kind: 'tutorial' })
  }, [startLevel])

  const completeLevel = useCallback(
    (result: CaseResult) => {
      if (document.pointerLockElement) document.exitPointerLock()
      const caseDef = activeCase
      if (!caseDef) return

      const nextResults = { ...results, [String(caseDef.id)]: result }
      let nextUnlocked = unlocked
      let nextDiscipline = disciplineUnlocked
      let nextStats = disciplineStats
      let nextTutorialDone = tutorialDone
      let points = 0
      let wasBest = false

      if (track.kind === 'campaign') {
        nextUnlocked = Math.max(unlocked, levelIndex + 2)
        setUnlocked(nextUnlocked)
      } else if (track.kind === 'discipline') {
        nextDiscipline = {
          ...disciplineUnlocked,
          [track.mode]: Math.max(disciplineUnlocked[track.mode], levelIndex + 2),
        }
        setDisciplineUnlocked(nextDiscipline)

        points = runPoints(result.stars, caseDef)
        const prev = disciplineStats[track.mode]
        wasBest = points > prev.bestPoints
        nextStats = {
          ...disciplineStats,
          [track.mode]: {
            lastPoints: points,
            bestPoints: Math.max(prev.bestPoints, points),
            lastStars: result.stars,
            bestStars: Math.max(prev.bestStars, result.stars),
            depth: Math.max(prev.depth, levelIndex + 1),
          },
        }
        setDisciplineStats(nextStats)
        setLastRunPoints(points)
        setLastWasBest(wasBest)
      } else if (track.kind === 'tutorial' && levelIndex >= 1) {
        nextTutorialDone = true
        setTutorialDone(true)
      }

      setResults(nextResults)
      setLastResult(result)
      persistAll({
        unlocked: nextUnlocked,
        results: nextResults,
        disciplineUnlocked: nextDiscipline,
        disciplineStats: nextStats,
        tutorialDone: nextTutorialDone,
      })
      setScreen('result')
      setSession(null)
    },
    [
      activeCase,
      disciplineStats,
      disciplineUnlocked,
      levelIndex,
      persistAll,
      results,
      track,
      tutorialDone,
      unlocked,
    ],
  )

  const advanceAfterResult = useCallback(() => {
    if (track.kind === 'discipline') {
      startLevel(levelIndex + 1)
      return
    }
    const next = levelIndex + 1
    const len = track.kind === 'tutorial' ? 2 : SIGNAL_CASES.length
    if (next >= len) {
      if (track.kind === 'campaign') {
        goFinal()
        return
      }
      goHub()
      return
    }
    startLevel(next)
  }, [goFinal, goHub, levelIndex, startLevel, track.kind])

  const value = useMemo(
    () => ({
      screen,
      track,
      activeCases,
      activeCase,
      levelIndex,
      unlocked,
      disciplineUnlocked,
      disciplineStats,
      results,
      session,
      lastResult,
      lastRunPoints,
      lastWasBest,
      totalStars,
      tutorialDone,
      goCover,
      goHub,
      goMap,
      goGuide,
      goFinal,
      startCampaign,
      startDiscipline,
      startTutorial,
      startLevel,
      completeLevel,
      advanceAfterResult,
      exitPlay,
      isLocked,
    }),
    [
      screen,
      track,
      activeCases,
      activeCase,
      levelIndex,
      unlocked,
      disciplineUnlocked,
      disciplineStats,
      results,
      session,
      lastResult,
      lastRunPoints,
      lastWasBest,
      totalStars,
      tutorialDone,
      goCover,
      goHub,
      goMap,
      goGuide,
      goFinal,
      startCampaign,
      startDiscipline,
      startTutorial,
      startLevel,
      completeLevel,
      advanceAfterResult,
      exitPlay,
      isLocked,
    ],
  )

  return <CampaignContext.Provider value={value}>{children}</CampaignContext.Provider>
}

export function useCampaign() {
  const ctx = useContext(CampaignContext)
  if (!ctx) throw new Error('useCampaign must be used within CampaignProvider')
  return ctx
}
