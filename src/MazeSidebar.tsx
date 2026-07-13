import { AerialView } from './AerialView'
import { defaultHintMode, displayCaseCode, EC_MAX } from './cases'
import { QrPreview } from './QrPreview'
import { corruptionPercent } from './scoring'
import { tutorialPracticeComplete, countTutorialPracticeFlips } from './tutorial'
import { useCampaign } from './useCampaign'
import { useMazeGame } from './useMazeGame'

export function MazeSidebar() {
  const {
    caseDef,
    session,
    grid,
    original,
    decoded,
    diffs,
    moves,
    toggles,
    statusLabel,
    statusKind,
    canLockIn,
    canFinish,
    hintRevealed,
    hintPenalty,
    reset,
    revealHint,
    revealSolution,
    lockInOrFinish,
    cameraMode,
  } = useMazeGame()
  const { track, levelIndex } = useCampaign()

  const hintMode = defaultHintMode(caseDef)
  const practice = Boolean(session.isTutorialPractice)
  const practiceReady = practice && tutorialPracticeComplete(grid, session)
  const practiceFlips = practice ? countTutorialPracticeFlips(grid, session) : 0
  const targeted = caseDef.mode === 'hijack' || caseDef.mode === 'restore'
  const pct = corruptionPercent(diffs, grid).toFixed(1)
  const total = session.size * session.size
  const required = session.par ?? Object.keys(session.hintSet).length
  const caseCode = displayCaseCode(caseDef, track, levelIndex)
  const levelTally = track.kind === 'discipline' ? ` · Lv ${levelIndex + 1}` : ''
  const overviewControls = cameraMode === 'topDown' || cameraMode === 'orbit'
  const topDownControls = cameraMode === 'topDown'

  return (
    <aside className="maze-sidebar">
      <div className="maze-sidebar__scroll">
        <div className="maze-sidebar__header">
          <p className="demo-eyebrow">
            {caseCode}
            {levelTally} ·{' '}
            <span className={`sb-badge sb-badge--${caseDef.mode === 'tutorial' ? 'survive' : caseDef.mode}`}>
              {caseDef.mode === 'tutorial' ? 'training' : caseDef.mode}
            </span>
          </p>
          <h2>{caseDef.title}</h2>
        </div>

        <section className="panel">
          <p className="panel-label">Briefing</p>
          <p className="panel-copy">{caseDef.briefing}</p>
          <p className="panel-hint">
            {topDownControls ? (
              <>
                <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> move · <kbd>Q</kbd>/<kbd>E</kbd> turn ·{' '}
                <kbd>Space</kbd> / click flip ahead · <kbd>R</kbd> reset · ☰ camera / env / palette
              </>
            ) : overviewControls ? (
              <>
                <kbd>W</kbd>/<kbd>↑</kbd> <kbd>A</kbd>/<kbd>←</kbd> <kbd>S</kbd>/<kbd>↓</kbd> <kbd>D</kbd>/
                <kbd>→</kbd> step · <kbd>Q</kbd>/<kbd>E</kbd> turn · <kbd>Space</kbd> / click flip ahead · <kbd>R</kbd>{' '}
                reset · ☰ camera / env / palette
              </>
            ) : (
              <>
                <kbd>W</kbd>/<kbd>↑</kbd> forward · <kbd>S</kbd>/<kbd>↓</kbd> back · <kbd>A</kbd>/<kbd>←</kbd> turn
                left · <kbd>D</kbd>/<kbd>→</kbd> turn right · <kbd>Space</kbd> / click toggle · <kbd>R</kbd> reset
                · ☰ camera / env / palette
              </>
            )}
          </p>
        </section>

        {(hintPenalty || practice) && (
          <div className="maze-sidebar__notes">
            {hintPenalty ? <p className="panel-hint">Diff map used — ★ capped at 2</p> : null}
            {practice ? (
              <p className="panel-hint">Flip every highlighted tile (rings in the maze + aerial map), then complete training.</p>
            ) : null}
          </div>
        )}

        <AerialView />

        {!practice ? (
          <details
            className="qr-fold"
            onToggle={(e) => {
              const el = e.currentTarget
              if (el.open) {
                requestAnimationFrame(() => {
                  el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
                })
              }
            }}
          >
            <summary className="qr-fold__summary">QR previews</summary>
            <div className="qr-row">
              <QrPreview label="Original QR" matrix={original} caption={caseDef.text} />
              {session.target ? (
                <QrPreview
                  label={caseDef.mode === 'restore' ? 'Clean target' : 'Target QR'}
                  matrix={session.target}
                  caption={caseDef.mode === 'hijack' ? caseDef.target : caseDef.text}
                />
              ) : (
                <QrPreview label="Live maze" matrix={grid} caption={decoded ?? 'decoding…'} />
              )}
            </div>
          </details>
        ) : null}
      </div>

      <div className="maze-sidebar__dock">
        <section className="panel panel--spec">
          <p className="panel-label">{practice ? 'Training' : 'Spec'}</p>
          {practice ? (
            <div className="sb-spec">
              <div className="sb-spec-row">
                <span>Goal</span>
                <b>Flip marked modules</b>
              </div>
              <div className="sb-spec-row">
                <span>Marked</span>
                <b>
                  {practiceFlips} / {required} flipped
                </b>
              </div>
              <div className="sb-spec-row">
                <span>Grid</span>
                <b>
                  {session.size} × {session.size}
                </b>
              </div>
            </div>
          ) : (
            <div className="sb-spec">
              <div className="sb-spec-row">
                <span>Original</span>
                <b>{caseDef.text}</b>
              </div>
              {caseDef.mode === 'hijack' && caseDef.target ? (
                <div className="sb-spec-row">
                  <span>Target</span>
                  <b className="sb-spec-target">{caseDef.target}</b>
                </div>
              ) : null}
              {caseDef.mode === 'restore' ? (
                <div className="sb-spec-row">
                  <span>Status</span>
                  <b className="sb-spec-target">Corrupted — unreadable</b>
                </div>
              ) : null}
              <div className="sb-spec-row">
                <span>Error correction</span>
                <b>
                  Level {caseDef.ec} (~{EC_MAX[caseDef.ec]}%)
                </b>
              </div>
              <div className="sb-spec-row">
                <span>Grid</span>
                <b>
                  {session.size} × {session.size}
                </b>
              </div>
            </div>
          )}
          <div className={`sb-status sb-status--${statusKind}`}>{statusLabel}</div>
          {!practice ? (
            <div className="sb-readout">
              <div className="sb-readout-line">
                <span>Decoded</span>
                <b>{decoded ?? '—'}</b>
              </div>
              <div className="sb-readout-line">
                <span>Modules altered</span>
                <b>
                  {diffs} / {total}
                </b>
              </div>
              {targeted && session.par !== null ? (
                <div className="sb-readout-line">
                  <span>Par (raw diff)</span>
                  <b>{session.par} flips</b>
                </div>
              ) : caseDef.mode === 'break' ? (
                <div className="sb-readout-line">
                  <span>Goal</span>
                  <b>Fewest possible</b>
                </div>
              ) : (
                <div className="sb-readout-line">
                  <span>Corrupted</span>
                  <b>{pct}%</b>
                </div>
              )}
              <div className="sb-readout-line">
                <span>Moves / toggles</span>
                <b>
                  {moves} / {toggles}
                </b>
              </div>
            </div>
          ) : (
            <div className="sb-readout">
              <div className="sb-readout-line">
                <span>Moves / toggles</span>
                <b>
                  {moves} / {toggles}
                </b>
              </div>
              <div className="sb-readout-line">
                <span>Hint</span>
                <b>Marked tiles on aerial map + in the maze</b>
              </div>
            </div>
          )}
        </section>

        <div className="maze-sidebar__actions">
          <button type="button" className="reset-btn" onClick={reset}>
            Reset
          </button>
          {targeted && hintMode === 'toggle' && !hintRevealed ? (
            <button type="button" className="reset-btn" onClick={revealHint}>
              Diff map
            </button>
          ) : null}
          {targeted ? (
            <button type="button" className="reset-btn" onClick={revealSolution}>
              Give up
            </button>
          ) : null}
          {practice ? (
            <button
              type="button"
              className="sb-primary-btn"
              disabled={!practiceReady || !canLockIn}
              onClick={lockInOrFinish}
            >
              Complete →
            </button>
          ) : caseDef.mode === 'survive' || caseDef.mode === 'break' ? (
            <button
              type="button"
              className="sb-primary-btn"
              disabled={!canLockIn}
              onClick={lockInOrFinish}
            >
              Lock in score
            </button>
          ) : (
            <button
              type="button"
              className="sb-primary-btn"
              disabled={!canFinish}
              onClick={lockInOrFinish}
            >
              Log result →
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
