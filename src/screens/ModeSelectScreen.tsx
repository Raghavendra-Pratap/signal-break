import {
  DISCIPLINE_META,
  DISCIPLINE_MODES,
  MAX_CAMPAIGN_STARS,
  SIGNAL_CASES,
  casesForMode,
} from '../cases'
import type { DisciplineMode, DisciplineStats } from '../types'

export function ModeSelectScreen({
  totalStars,
  tutorialDone,
  disciplineUnlocked,
  disciplineStats,
  onBack,
  onTutorial,
  onCampaign,
  onDiscipline,
}: {
  totalStars: number
  tutorialDone: boolean
  disciplineUnlocked: Record<DisciplineMode, number>
  disciplineStats: Record<DisciplineMode, DisciplineStats>
  onBack: () => void
  onTutorial: () => void
  onCampaign: () => void
  onDiscipline: (mode: DisciplineMode) => void
}) {
  return (
    <div className="sb-screen">
      <div className="sb-shell sb-hub">
        <button type="button" className="sb-back-link" onClick={onBack}>
          ← Back to cover
        </button>

        <div className="sb-map-head">
          <div>
            <p className="sb-eyebrow">Select assignment</p>
            <h2>Field Ops</h2>
          </div>
          <div className="sb-score-tally">
            CAMPAIGN <b>{totalStars}</b> / {MAX_CAMPAIGN_STARS} ★
          </div>
        </div>
        <hr className="sb-rule" />

        <div className="sb-hub-grid">
          <button type="button" className="sb-hub-card sb-hub-card--tutorial" onClick={onTutorial}>
            <span className="sb-hub-card__eyebrow">Onboarding</span>
            <h3>Tutorial</h3>
            <p>
              Practice maze for controls, then a tiny Survive QR. Recommended before the real cases.
            </p>
            <span className="sb-hub-card__cta">
              {tutorialDone ? 'Replay training →' : 'Start training →'}
            </span>
          </button>

          <button type="button" className="sb-hub-card sb-hub-card--campaign" onClick={onCampaign}>
            <span className="sb-hub-card__eyebrow">Mixed track</span>
            <h3>Campaign</h3>
            <p>
              All {SIGNAL_CASES.length} cases in sequence — Survive, Hijack, Kill Shot, and Cold Case
              interleaved.
            </p>
            <span className="sb-hub-card__cta">Open case files →</span>
          </button>

          {DISCIPLINE_MODES.map((mode) => {
            const meta = DISCIPLINE_META[mode]
            const bank = casesForMode(mode).length
            const unlocked = disciplineUnlocked[mode]
            const stats = disciplineStats[mode]
            const bankCleared = Math.min(Math.max(0, unlocked - 1), bank)
            return (
              <button
                key={mode}
                type="button"
                className={`sb-hub-card sb-hub-card--${meta.badge}`}
                onClick={() => onDiscipline(mode)}
              >
                <span className={`sb-badge sb-badge--${meta.badge}`}>{meta.badge}</span>
                <h3>{meta.title}</h3>
                <p>
                  {meta.blurb} Authored bank first, then endless generated drills.
                </p>
                <span className="sb-hub-card__meta">
                  Bank {bankCleared}/{bank}
                  {stats.depth > 0 ? ` · Depth ${stats.depth}` : ''}
                  <br />
                  Best <b>{stats.bestPoints}</b>
                  {stats.lastPoints > 0 ? ` · Last ${stats.lastPoints}` : ''}
                </span>
                <span className="sb-hub-card__cta">Begin →</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
