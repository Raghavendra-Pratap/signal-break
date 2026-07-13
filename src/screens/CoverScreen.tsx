import { MAX_CAMPAIGN_STARS, SIGNAL_CASES } from '../cases'

export function CoverScreen({
  onBegin,
  onGuide,
}: {
  onBegin: () => void
  onGuide: () => void
}) {
  return (
    <div className="sb-screen">
      <div className="sb-shell sb-cover">
        <div className="sb-stamp">Field Manual · Restricted</div>
        <h1 className="sb-title">
          SIGNAL
          <br />
          <span>BREAK</span>
        </h1>
        <p className="sb-sub">
          Every QR code carries more data than it needs to. That spare capacity is error correction —
          a cushion built to survive scratches, glare, and bad printing. This manual is about finding
          the edge of that cushion, and about pushing a message somewhere it was never meant to go.
        </p>
        <div className="sb-brief">
          <h3>Four disciplines</h3>
          <ol>
            <li>
              <b>SURVIVE</b> — flip modules until the code goes unreadable. Bank your score right
              before it does.
            </li>
            <li>
              <b>HIJACK</b> — retune a code so it scans as a different message entirely, using as few
              edits as possible.
            </li>
            <li>
              <b>KILL SHOT</b> — find the fewest possible flips that drop the signal. Some modules
              matter far more than others.
            </li>
            <li>
              <b>COLD CASE</b> — a code arrives already damaged. Reconstruct the original with no
              wasted moves.
            </li>
          </ol>
        </div>
        <div className="sb-cta-row">
          <button type="button" className="sb-cta" onClick={onBegin}>
            Begin Inspection →
          </button>
          <button type="button" className="sb-cta sb-cta--ghost" onClick={onGuide}>
            How QR Codes Work
          </button>
        </div>
        <p className="sb-footnote">
          {SIGNAL_CASES.length} cases · {MAX_CAMPAIGN_STARS} ★ max
        </p>
      </div>
    </div>
  )
}
