import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  CAMERA_MODES,
  type CameraMode,
  cameraModeUsesPointerLock,
  MAX_LOOK_PITCH,
  MIN_LOOK_PITCH,
} from './cameraConfig'
import { winTextFor } from './caseSession'
import {
  getCharacter,
  nextCharacterId,
  type CharacterConfig,
  type CharacterId,
} from './characters'
import { cameraYawToDirection, DIRECTION_GROUND_YAW, directionToLookYaw, yawToDirection } from './directionUtils'
import {
  getMazeEnvironment,
  nextMazeEnvironment,
  type MazeEnvironment,
  type MazeEnvironmentId,
} from './environments'
import { movementYaw } from './movementYaw'
import { decodeMatrix } from './qrDecode'
import { cloneMatrix, diffCount } from './qrMatrix'
import { scoreBreak, scoreSurvive, scoreTargeted } from './scoring'
import { getMazeTheme, nextMazeTheme, type MazeTheme, type MazeThemeId } from './themes'
import { tutorialPracticeComplete, decodeTutorialMini } from './tutorial'
import { clearFlippingCells } from './tileFlipRegistry'
import type {
  CaseResult,
  CaseSession,
  Cell,
  Direction,
  Matrix,
  SignalCase,
} from './types'
import { DIRECTION_DELTA, hintKey } from './types'

export interface TileFlipEvent {
  id: number
  x: number
  z: number
  from: Cell
  to: Cell
}

export type StatusKind = 'ok' | 'bad' | 'win'

export interface MazeGameState {
  session: CaseSession
  caseDef: SignalCase
  grid: Matrix
  original: Matrix
  player: { x: number; z: number }
  facing: Direction
  lookYaw: number
  lookPitch: number
  cameraMode: CameraMode
  environment: MazeEnvironment
  environmentId: MazeEnvironmentId
  theme: MazeTheme
  themeId: MazeThemeId
  characterId: CharacterId
  character: CharacterConfig
  /** @deprecated use character */
  characterStyle: CharacterConfig
  pointerLocked: boolean
  moves: number
  toggles: number
  lastTileFlip: TileFlipEvent | null
  decoded: string | null
  diffs: number
  hintRevealed: boolean
  hintPenalty: boolean
  gaveUp: boolean
  sessionComplete: boolean
  canLockIn: boolean
  canFinish: boolean
  statusLabel: string
  statusKind: StatusKind
  lightMode: boolean
  setLightMode: (on: boolean) => void
  toggleLightMode: () => void
  setCameraMode: (mode: CameraMode) => void
  setEnvironment: (environmentId: MazeEnvironmentId) => void
  cycleEnvironment: () => void
  setTheme: (themeId: MazeThemeId) => void
  cycleTheme: () => void
  setCharacter: (characterId: CharacterId) => void
  cycleCharacter: () => void
  cycleCameraMode: () => void
  move: (direction: Direction) => void
  /** Snap look + aim yaw to a cardinal (used by top-down and arrow keys). */
  faceDirection: (direction: Direction) => void
  addLookDelta: (dx: number, dy: number) => void
  setPointerLocked: (locked: boolean) => void
  toggleFacingTile: () => void
  reset: () => void
  revealHint: () => void
  revealSolution: () => void
  lockInOrFinish: () => void
}

const MazeGameContext = createContext<MazeGameState | null>(null)

function inBounds(grid: Matrix, x: number, z: number) {
  return z >= 0 && z < grid.length && x >= 0 && x < grid[0].length
}

function deriveStatus(
  caseDef: SignalCase,
  decoded: string | null,
  canFinish: boolean,
  practiceReady: boolean,
): { statusLabel: string; statusKind: StatusKind } {
  const mode = caseDef.mode
  if (mode === 'tutorial') {
    if (practiceReady) return { statusLabel: 'Drills Complete', statusKind: 'win' }
    return { statusLabel: 'Flip Marked Modules', statusKind: 'ok' }
  }
  if (mode === 'survive') {
    if (decoded === caseDef.text) return { statusLabel: 'Signal Locked', statusKind: 'ok' }
    return { statusLabel: 'Signal Lost', statusKind: 'bad' }
  }
  if (mode === 'break') {
    if (decoded !== caseDef.text) return { statusLabel: 'Breach Confirmed', statusKind: 'win' }
    return { statusLabel: 'Still Locked', statusKind: 'bad' }
  }
  if (mode === 'hijack') {
    if (canFinish) return { statusLabel: 'Hijack Successful', statusKind: 'win' }
    if (decoded === caseDef.text) return { statusLabel: 'Reads Original', statusKind: 'ok' }
    if (decoded) return { statusLabel: 'Reads Garbage', statusKind: 'bad' }
    return { statusLabel: 'No Signal', statusKind: 'bad' }
  }
  // restore
  if (canFinish) return { statusLabel: 'Fully Restored', statusKind: 'win' }
  if (decoded) return { statusLabel: 'Misreading', statusKind: 'bad' }
  return { statusLabel: 'No Signal', statusKind: 'bad' }
}

export function MazeGameProvider({
  session,
  onComplete,
  children,
}: {
  session: CaseSession
  onComplete: (result: CaseResult) => void
  children: ReactNode
}) {
  const [grid, setGrid] = useState(() => cloneMatrix(session.initialWorking))
  const [player, setPlayer] = useState(session.spawn)
  const [lookYaw, setLookYaw] = useState(0)
  const [lookPitch, setLookPitch] = useState(-0.06)
  const [cameraMode, setCameraModeState] = useState<CameraMode>('thirdPerson')
  const [environmentId, setEnvironmentId] = useState<MazeEnvironmentId>('blocks')
  const environment = useMemo(() => getMazeEnvironment(environmentId), [environmentId])
  const [themeId, setThemeId] = useState<MazeThemeId>(() => getMazeEnvironment('blocks').defaultThemeId)
  const theme = useMemo(() => getMazeTheme(themeId), [themeId])
  const [characterId, setCharacterId] = useState<CharacterId>('blockman')
  const character = useMemo(() => getCharacter(characterId), [characterId])
  const [pointerLocked, setPointerLocked] = useState(false)
  const [lightMode, setLightMode] = useState(false)
  const [moves, setMoves] = useState(0)
  const [toggles, setToggles] = useState(0)
  const [lastTileFlip, setLastTileFlip] = useState<TileFlipEvent | null>(null)
  const [decoded, setDecoded] = useState<string | null>(() => {
    if (session.isTutorialPractice) return null
    if (session.isTutorialMini) return decodeTutorialMini(session.initialWorking, session)
    return decodeMatrix(session.initialWorking)
  })
  const [hintRevealed, setHintRevealed] = useState(session.hintRevealed)
  const [hintPenalty, setHintPenalty] = useState(false)
  const [gaveUp, setGaveUp] = useState(false)
  const [sessionComplete, setSessionComplete] = useState(false)

  const caseDef = session.caseDef
  const facing = useMemo(() => {
    // Third-person lookYaw uses a different zero point than first-person.
    if (cameraMode === 'thirdPerson') return yawToDirection(lookYaw)
    return cameraYawToDirection(lookYaw)
  }, [cameraMode, lookYaw])
  const diffs = useMemo(() => diffCount(grid, session.original), [grid, session.original])

  const practiceReady = session.isTutorialPractice
    ? tutorialPracticeComplete(grid, session)
    : false

  const winText = winTextFor(caseDef)
  const targeted = caseDef.mode === 'hijack' || caseDef.mode === 'restore'
  const canFinish = targeted && winText !== null && decoded === winText
  const canLockIn =
    !sessionComplete &&
    ((session.isTutorialPractice && practiceReady) ||
      (caseDef.mode === 'survive' && decoded === caseDef.text && diffs > 0) ||
      (caseDef.mode === 'break' && decoded !== caseDef.text) ||
      (targeted && canFinish))

  const { statusLabel, statusKind } = useMemo(
    () => deriveStatus(caseDef, decoded, canFinish, practiceReady),
    [caseDef, decoded, canFinish, practiceReady],
  )

  const refreshDecode = useCallback(
    (matrix: Matrix) => {
      if (session.isTutorialPractice) {
        setDecoded(null)
        return
      }
      if (session.isTutorialMini) {
        setDecoded(decodeTutorialMini(matrix, session))
        return
      }
      setDecoded(decodeMatrix(matrix))
    },
    [session],
  )

  const reset = useCallback(() => {
    const next = cloneMatrix(session.initialWorking)
    setGrid(next)
    setPlayer(session.spawn)
    setLookYaw(0)
    setLookPitch(-0.06)
    setMoves(0)
    setToggles(0)
    setLastTileFlip(null)
    setGaveUp(false)
    setSessionComplete(false)
    setHintRevealed(session.hintRevealed)
    setHintPenalty(false)
    clearFlippingCells()
    refreshDecode(next)
  }, [refreshDecode, session])

  useEffect(() => {
    reset()
  }, [session.caseDef.id, reset])

  const setCameraMode = useCallback((mode: CameraMode) => {
    if (!cameraModeUsesPointerLock(mode) && document.pointerLockElement) {
      document.exitPointerLock()
    }
    setCameraModeState(mode)
  }, [])

  const setEnvironment = useCallback((id: MazeEnvironmentId) => {
    const env = getMazeEnvironment(id)
    setEnvironmentId(id)
    setThemeId(env.defaultThemeId)
  }, [])

  const cycleEnvironment = useCallback(() => {
    setEnvironmentId((current) => {
      const next = nextMazeEnvironment(current)
      const env = getMazeEnvironment(next)
      setThemeId(env.defaultThemeId)
      return next
    })
  }, [])

  const setTheme = useCallback((id: MazeThemeId) => {
    setThemeId(id)
  }, [])

  const cycleTheme = useCallback(() => {
    setThemeId((current) => nextMazeTheme(current))
  }, [])

  const setCharacter = useCallback((id: CharacterId) => {
    setCharacterId(id)
  }, [])

  const cycleCharacter = useCallback(() => {
    setCharacterId((current) => nextCharacterId(current))
  }, [])

  const toggleLightMode = useCallback(() => {
    setLightMode((on) => !on)
  }, [])

  const cycleCameraMode = useCallback(() => {
    setCameraModeState((current) => {
      const index = CAMERA_MODES.indexOf(current)
      const next = CAMERA_MODES[(index + 1) % CAMERA_MODES.length]
      if (!cameraModeUsesPointerLock(next) && document.pointerLockElement) {
        document.exitPointerLock()
      }
      return next
    })
  }, [])

  const addLookDelta = useCallback((dx: number, dy: number) => {
    setLookYaw((yaw) => yaw + dx)
    setLookPitch((pitch) => Math.max(MIN_LOOK_PITCH, Math.min(MAX_LOOK_PITCH, pitch + dy)))
  }, [])

  const faceDirection = useCallback(
    (direction: Direction) => {
      setLookYaw(directionToLookYaw(direction, cameraMode))
      movementYaw.current = DIRECTION_GROUND_YAW[direction]
    },
    [cameraMode],
  )

  const move = useCallback(
    (direction: Direction) => {
      if (sessionComplete) return

      // Orbit: face the grid direction you step toward.
      // Top-down: arrows/WASD strafe — facing only changes with Q/E.
      if (cameraMode === 'orbit') {
        faceDirection(direction)
      }

      const delta = DIRECTION_DELTA[direction]
      const nx = player.x + delta.x
      const nz = player.z + delta.z
      if (!inBounds(grid, nx, nz)) return
      if (grid[nz][nx] === 1) return
      setPlayer({ x: nx, z: nz })
      setMoves((count) => count + 1)
    },
    [cameraMode, faceDirection, grid, player, sessionComplete],
  )

  const toggleFacingTile = useCallback(() => {
    if (sessionComplete) return
    const direction = yawToDirection(movementYaw.current)
    const delta = DIRECTION_DELTA[direction]
    const tx = player.x + delta.x
    const tz = player.z + delta.z
    if (!inBounds(grid, tx, tz)) return

    const from = grid[tz][tx] as Cell
    const to = (from === 1 ? 0 : 1) as Cell

    setGrid((current) => {
      const next = cloneMatrix(current)
      next[tz][tx] = to
      refreshDecode(next)
      return next
    })
    const flipId = toggles + 1
    setLastTileFlip({ id: flipId, x: tx, z: tz, from, to })
    setToggles(flipId)
  }, [grid, player, refreshDecode, sessionComplete, toggles])

  const revealHint = useCallback(() => {
    setHintRevealed(true)
    setHintPenalty(true)
  }, [])

  const revealSolution = useCallback(() => {
    if (!session.target) return
    const next = cloneMatrix(session.target)
    setGrid(next)
    setGaveUp(true)
    clearFlippingCells()
    refreshDecode(next)
  }, [refreshDecode, session.target])

  const lockInOrFinish = useCallback(() => {
    if (sessionComplete) return
    const total = session.size * session.size
    let result: CaseResult

    if (session.isTutorialPractice) {
      if (!tutorialPracticeComplete(grid, session)) return
      result = {
        stars: 0,
        stat1: diffs,
        stat2: session.par,
        mode: 'tutorial',
      }
    } else if (caseDef.mode === 'survive') {
      if (!(decoded === caseDef.text && diffs > 0)) return
      result = scoreSurvive(diffs, total, caseDef.ec)
    } else if (caseDef.mode === 'break') {
      if (decoded === caseDef.text) return
      result = scoreBreak(diffs)
    } else if (caseDef.mode === 'hijack' || caseDef.mode === 'restore') {
      if (!canFinish || session.par === null) return
      result = scoreTargeted(diffs, session.par, caseDef.mode, { gaveUp, hintPenalty })
    } else {
      return
    }

    setSessionComplete(true)
    onComplete(result)
  }, [
    canFinish,
    caseDef,
    decoded,
    diffs,
    gaveUp,
    grid,
    hintPenalty,
    onComplete,
    session,
    sessionComplete,
  ])

  return (
    <MazeGameContext.Provider
      value={{
        session,
        caseDef,
        grid,
        original: session.original,
        player,
        facing,
        lookYaw,
        lookPitch,
        cameraMode,
        environment,
        environmentId,
        theme,
        themeId,
        characterId,
        character,
        characterStyle: character,
        pointerLocked,
        moves,
        toggles,
        lastTileFlip,
        decoded,
        diffs,
        hintRevealed,
        hintPenalty,
        gaveUp,
        sessionComplete,
        canLockIn,
        canFinish,
        statusLabel,
        statusKind,
        lightMode,
        setLightMode,
        toggleLightMode,
        setCameraMode,
        setEnvironment,
        cycleEnvironment,
        setTheme,
        cycleTheme,
        setCharacter,
        cycleCharacter,
        cycleCameraMode,
        move,
        faceDirection,
        addLookDelta,
        setPointerLocked,
        toggleFacingTile,
        reset,
        revealHint,
        revealSolution,
        lockInOrFinish,
      }}
    >
      {children}
    </MazeGameContext.Provider>
  )
}

export function useMazeGame() {
  const ctx = useContext(MazeGameContext)
  if (!ctx) throw new Error('useMazeGame must be used within MazeGameProvider')
  return ctx
}

export function isHintCell(
  session: CaseSession,
  hintRevealed: boolean,
  x: number,
  z: number,
  grid?: Matrix,
): boolean {
  if (!hintRevealed || !session.hintSet[hintKey(x, z)]) return false
  if (!grid) return true

  // Tutorial: hide mark once the trainee has flipped that cell.
  if (session.isTutorialPractice) {
    return grid[z][x] === session.original[z][x]
  }

  // Hijack / restore: hide mark once the cell matches the target matrix.
  if (session.target) {
    return grid[z][x] !== session.target[z][x]
  }

  return true
}
