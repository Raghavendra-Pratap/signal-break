import { Canvas } from '@react-three/fiber'
import { Suspense, type CSSProperties } from 'react'
import { displayCaseCode } from './cases'
import { CAMERA_VERTICAL_FOV, cameraModeUsesPointerLock } from './cameraConfig'
import { MazeHamburgerMenu } from './MazeHamburgerMenu'
import { MazeScene } from './MazeScene'
import { MazeSidebar } from './MazeSidebar'
import { MobileControls } from './MobileControls'
import { QrMazeErrorBoundary } from './QrMazeErrorBoundary'
import { isTouchPlayTarget } from './touchPlay'
import { CaseMapScreen } from './screens/CaseMapScreen'
import { CoverScreen } from './screens/CoverScreen'
import { FinalScreen } from './screens/FinalScreen'
import { ModeSelectScreen } from './screens/ModeSelectScreen'
import { QrGuideScreen } from './screens/QrGuideScreen'
import { ResultScreen } from './screens/ResultScreen'
import { CampaignProvider, useCampaign } from './useCampaign'
import { MazeGameProvider, useMazeGame } from './useMazeGame'
import { useMazeControls } from './useMazeControls'
import './qr-maze.css'
import './signal-break.css'

function PointerLockHint() {
  const { pointerLocked, sessionComplete, cameraMode } = useMazeGame()
  if (isTouchPlayTarget()) return null
  if (!cameraModeUsesPointerLock(cameraMode) || pointerLocked || sessionComplete) return null

  return (
    <div className="qr-maze-lock-hint">
      <span>Click maze to look around</span>
      <small>First click captures mouse · left-click toggles tiles</small>
    </div>
  )
}

function LightModeToggle() {
  const { lightMode, toggleLightMode } = useMazeGame()

  return (
    <button
      type="button"
      className={`qr-maze-light-toggle${lightMode ? ' is-active' : ''}`}
      onClick={toggleLightMode}
      title="Toggle light / dark scene (L)"
    >
      {lightMode ? '☀ Light' : '☾ Dark'}
    </button>
  )
}

function MazeGameInner() {
  useMazeControls()
  const { theme, lightMode } = useMazeGame()
  const { exitPlay, track } = useCampaign()
  const backLabel = track.kind === 'campaign' ? '← Cases' : '← Modes'

  return (
    <div
      className={`qr-maze-layout${lightMode ? ' qr-maze-layout--light' : ''}`}
      style={{ '--ui-accent': theme.uiAccent } as CSSProperties}
    >
      <div className="qr-maze-stage">
        <button type="button" className="qr-maze-back" onClick={exitPlay}>
          {backLabel}
        </button>
        <div className="qr-maze-stage-tools">
          <LightModeToggle />
          <MazeHamburgerMenu />
        </div>
        <PointerLockHint />
        <MobileControls />
        <Suspense fallback={<div className="qr-maze-loading">Loading maze…</div>}>
          <Canvas
            shadows
            camera={{ fov: CAMERA_VERTICAL_FOV, near: 0.05, far: 40 }}
            dpr={[1, 1.5]}
          >
            <MazeScene />
          </Canvas>
        </Suspense>
      </div>
      <MazeSidebar />
    </div>
  )
}

function PlayScreen() {
  const { session, completeLevel } = useCampaign()
  if (!session) return null

  return (
    <MazeGameProvider session={session} onComplete={completeLevel}>
      <MazeGameInner />
    </MazeGameProvider>
  )
}

function CampaignShell() {
  const {
    screen,
    track,
    activeCase,
    levelIndex,
    unlocked,
    disciplineUnlocked,
    disciplineStats,
    results,
    lastResult,
    lastRunPoints,
    lastWasBest,
    totalStars,
    tutorialDone,
    goMap,
    goGuide,
    goCover,
    goHub,
    startCampaign,
    startDiscipline,
    startTutorial,
    startLevel,
    advanceAfterResult,
  } = useCampaign()

  if (screen === 'cover') return <CoverScreen onBegin={goHub} onGuide={goGuide} />
  if (screen === 'guide') return <QrGuideScreen onBack={goCover} />
  if (screen === 'hub') {
    return (
      <ModeSelectScreen
        totalStars={totalStars}
        tutorialDone={tutorialDone}
        disciplineUnlocked={disciplineUnlocked}
        disciplineStats={disciplineStats}
        onBack={goCover}
        onTutorial={startTutorial}
        onCampaign={startCampaign}
        onDiscipline={startDiscipline}
      />
    )
  }
  if (screen === 'map') {
    return (
      <CaseMapScreen
        unlocked={unlocked}
        results={results}
        totalStars={totalStars}
        onOpen={startLevel}
        onBack={goHub}
      />
    )
  }
  if (screen === 'play') return <PlayScreen />
  if (screen === 'result' && lastResult) {
    const caseDef = activeCase
    if (!caseDef) return <CoverScreen onBegin={goHub} onGuide={goGuide} />
    const isLastTutorial = track.kind === 'tutorial' && levelIndex >= 1
    const isLastCampaign = track.kind === 'campaign' && levelIndex >= 9
    let nextLabel = 'Next Case →'
    if (track.kind === 'tutorial') {
      nextLabel = isLastTutorial ? 'Return to Field Ops →' : 'Next: First Flip →'
    } else if (track.kind === 'campaign' && isLastCampaign) {
      nextLabel = 'View Final Report →'
    } else if (track.kind === 'discipline') {
      nextLabel = 'Next Level →'
    }
    const exitLabel = track.kind === 'campaign' ? 'Case Files' : 'Field Ops'

    return (
      <ResultScreen
        caseDef={caseDef}
        displayCode={displayCaseCode(caseDef, track, levelIndex)}
        result={lastResult}
        isLast={isLastTutorial || isLastCampaign}
        nextLabel={nextLabel}
        exitLabel={exitLabel}
        runPoints={track.kind === 'discipline' ? lastRunPoints : undefined}
        isNewBest={track.kind === 'discipline' ? lastWasBest : undefined}
        onNext={advanceAfterResult}
        onExit={track.kind === 'campaign' ? goMap : goHub}
      />
    )
  }
  if (screen === 'final') return <FinalScreen totalStars={totalStars} onMap={goHub} />
  return <CoverScreen onBegin={goHub} onGuide={goGuide} />
}

export function QrMazeGame() {
  return (
    <QrMazeErrorBoundary>
      <CampaignProvider>
        <CampaignShell />
      </CampaignProvider>
    </QrMazeErrorBoundary>
  )
}
