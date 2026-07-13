import { EC_MAX } from '../cases'
import { resultHeadline } from '../scoring'
import type { CaseResult, SignalCase } from '../types'

export function ResultScreen({
  caseDef,
  displayCode,
  result,
  isLast,
  nextLabel,
  exitLabel,
  runPoints: points,
  isNewBest,
  onNext,
  onExit,
}: {
  caseDef: SignalCase
  displayCode: string
  result: CaseResult
  isLast: boolean
  nextLabel: string
  exitLabel: string
  runPoints?: number
  isNewBest?: boolean
  onNext: () => void
  onExit: () => void
}) {
  let statRow: { n: string | number; l: string }[] = []
  if (result.mode === 'tutorial') {
    statRow = [
      { n: result.stat1, l: 'Modules Flipped' },
      { n: String(result.stat2 ?? '—'), l: 'Required' },
    ]
  } else if (result.mode === 'survive') {
    statRow = [
      { n: result.stat1, l: 'Modules Altered' },
      { n: String(result.stat2), l: 'Corrupted' },
      { n: `~${EC_MAX[caseDef.ec]}%`, l: 'Field Max' },
    ]
  } else if (result.mode === 'break') {
    statRow = [
      { n: result.stat1, l: 'Flips Used' },
      { n: 1, l: 'Best Possible' },
    ]
  } else {
    statRow = [
      { n: result.stat1, l: 'Flips Used' },
      { n: String(result.stat2), l: 'Par' },
    ]
  }

  if (typeof points === 'number' && result.mode !== 'tutorial') {
    statRow = [...statRow, { n: points, l: 'Run Points' }]
  }

  const headline =
    result.mode === 'tutorial'
      ? isLast
        ? 'Training complete.'
        : 'Controls locked in.'
      : resultHeadline(result.stars)

  return (
    <div className="sb-screen">
      <div className="sb-shell sb-result">
        <span className="sb-eyebrow">{displayCode} complete</span>
        <h2 className="sb-headline">{headline}</h2>
        {isNewBest ? <p className="sb-new-best">New personal best</p> : null}
        {result.mode !== 'tutorial' ? (
          <div className="sb-stars-big" aria-label={`${result.stars} stars`}>
            {[1, 2, 3].map((s) => (
              <span key={s} className={s <= result.stars ? 'is-lit' : ''}>
                ★
              </span>
            ))}
          </div>
        ) : (
          <div className="sb-stars-big" aria-hidden>
            <span className="is-lit">★</span>
          </div>
        )}
        <div className="sb-stat-row">
          {statRow.map((s) => (
            <div key={s.l} className="sb-stat">
              <div className="sb-stat-n">{s.n}</div>
              <div className="sb-stat-l">{s.l}</div>
            </div>
          ))}
        </div>
        <div className="sb-result-actions">
          <button type="button" className="sb-cta" onClick={onNext}>
            {nextLabel}
          </button>
          <button type="button" className="sb-cta sb-cta--ghost" onClick={onExit}>
            {exitLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
