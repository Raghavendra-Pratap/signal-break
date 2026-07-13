import { MAX_CAMPAIGN_STARS, SIGNAL_CASES } from '../cases'
import type { CaseResult } from '../types'

export function CaseMapScreen({
  unlocked,
  results,
  totalStars,
  onOpen,
  onBack,
}: {
  unlocked: number
  results: Record<string, CaseResult>
  totalStars: number
  onOpen: (index: number) => void
  onBack: () => void
}) {
  return (
    <div className="sb-screen">
      <div className="sb-shell sb-map">
        <button type="button" className="sb-back-link" onClick={onBack}>
          ← Field Ops
        </button>
        <div className="sb-map-head">
          <h2>Case Files</h2>
          <div className="sb-score-tally">
            TOTAL <b>{totalStars}</b> / {MAX_CAMPAIGN_STARS} ★
          </div>
        </div>
        <hr className="sb-rule" />
        <div className="sb-case-grid">
          {SIGNAL_CASES.map((lv, i) => {
            const locked = i + 1 > unlocked
            const res = results[String(lv.id)]
            const stars = res?.stars ?? 0
            return (
              <div key={lv.id} className={`sb-case${locked ? ' is-locked' : ''}`}>
                <div className="sb-case-num">{String(lv.id).padStart(2, '0')}</div>
                <span className={`sb-badge sb-badge--${lv.mode}`}>{lv.mode}</span>
                <h4>{lv.title}</h4>
                <p className="sb-case-meta">
                  {lv.code} · EC LEVEL {lv.ec}
                  <br />
                  {lv.briefing}
                </p>
                <div className="sb-stars" aria-label={`${stars} stars`}>
                  {[1, 2, 3].map((s) => (
                    <span key={s} className={s <= stars ? 'is-lit' : ''}>
                      ★
                    </span>
                  ))}
                </div>
                <button type="button" disabled={locked} onClick={() => onOpen(i)}>
                  {locked ? 'Locked' : res ? 'Replay' : 'Open Case'}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
