import { MAX_CAMPAIGN_STARS } from '../cases'
import { finalRank } from '../scoring'

export function FinalScreen({ totalStars, onMap }: { totalStars: number; onMap: () => void }) {
  return (
    <div className="sb-screen">
      <div className="sb-shell sb-result">
        <span className="sb-eyebrow">Final report</span>
        <h2 className="sb-headline">
          {totalStars} / {MAX_CAMPAIGN_STARS} ★
        </h2>
        <p className="sb-rank">
          Rank awarded: <b>{finalRank(totalStars)}</b>
        </p>
        <div className="sb-result-actions">
          <button type="button" className="sb-cta" onClick={onMap}>
            Return to Field Ops
          </button>
        </div>
      </div>
    </div>
  )
}
