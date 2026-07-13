/**
 * In-app field guide — player-facing QR primer.
 * Source material: docs/QR_CODES.md
 */
export function QrGuideScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="sb-screen">
      <div className="sb-shell sb-guide">
        <button type="button" className="sb-back-link" onClick={onBack}>
          ← Back to cover
        </button>

        <p className="sb-eyebrow">Field appendix</p>
        <h1 className="sb-guide-title">
          How QR codes
          <br />
          <span>store data</span>
        </h1>
        <p className="sb-guide-lede">
          A QR code is a grid of dark and light squares — modules. Scanners recover a message from
          that grid even when parts of it are damaged. That spare capacity is error correction. This
          appendix is the theory behind every case in Signal Break.
        </p>

        <hr className="sb-rule" />

        <section className="sb-guide-section">
          <h2>1. Modules</h2>
          <p>
            Each cell is one bit of the symbol. Dark modules are walls in the maze; light modules are
            land. A scanner does not “see a logo” — it samples the whole matrix, then runs decoding
            math on the bits.
          </p>
          <div className="sb-guide-table">
            <div>
              <b>Dark</b>
              <span>Module = 1 · wall</span>
            </div>
            <div>
              <b>Light</b>
              <span>Module = 0 · land</span>
            </div>
          </div>
        </section>

        <section className="sb-guide-section">
          <h2>2. Anatomy</h2>
          <p>Not every square carries your message. Fixed patterns help the camera lock on:</p>
          <ul>
            <li>
              <b>Finder patterns</b> — the three large corner bulls-eyes. Orientation and “this is a
              QR.”
            </li>
            <li>
              <b>Timing patterns</b> — alternating lines that set module pitch.
            </li>
            <li>
              <b>Alignment patterns</b> — smaller bulls-eyes on larger codes (version 2+).
            </li>
            <li>
              <b>Quiet zone</b> — empty light margin around the symbol.
            </li>
            <li>
              <b>Format / version info</b> — error-correction level, mask ID, and (on big codes)
              version — protected with their own checksums.
            </li>
          </ul>
          <p>
            Everything else is the <b>data region</b>: payload codewords plus error-correction
            codewords, written in a zigzag and then masked.
          </p>
          <p className="sb-guide-note">
            Flipping finders or format bits often kills a scan before error correction can help —
            useful for Kill Shot.
          </p>
        </section>

        <section className="sb-guide-section">
          <h2>3. Versions (size)</h2>
          <p>
            Version 1 is 21×21 modules. Each step up adds four modules per side, up to version 40
            (177×177). Larger grids hold more message <em>and</em> more parity, but also more tiles to
            walk.
          </p>
          <p>
            In this campaign, a case’s <b>type number</b> is that version (<code>0</code> means
            auto-pick the smallest that fits).
          </p>
        </section>

        <section className="sb-guide-section">
          <h2>4. How a message becomes modules</h2>
          <ol>
            <li>
              <b>Mode</b> — numeric, alphanumeric, byte (URLs / UTF-8), kanji, and others. Denser
              modes waste fewer bits.
            </li>
            <li>
              <b>Bitstream</b> — mode bits, character count, encoded data, terminator, then pad bytes.
            </li>
            <li>
              <b>Codewords</b> — 8-bit chunks, often split into interleaved blocks so a scratch hits
              many blocks a little instead of one block a lot.
            </li>
            <li>
              <b>Error-correction codewords</b> — Reed–Solomon parity appended per block.
            </li>
            <li>
              <b>Placement + mask</b> — bits laid into the matrix; one of eight XOR masks breaks up
              ugly solid regions. Format info stores which mask won.
            </li>
          </ol>
        </section>

        <section className="sb-guide-section">
          <h2>5. Error correction — the cushion</h2>
          <p>
            QR codes intentionally carry more data than the message needs. The spare bytes are
            parity. Reed–Solomon can rebuild missing or wrong codewords up to a budget set by the
            level:
          </p>
          <div className="sb-guide-levels">
            <div>
              <span className="sb-badge sb-badge--survive">L</span>
              <b>~7%</b>
              <span>Low — max payload, thin cushion</span>
            </div>
            <div>
              <span className="sb-badge sb-badge--restore">M</span>
              <b>~15%</b>
              <span>Medium — common default</span>
            </div>
            <div>
              <span className="sb-badge sb-badge--hijack">Q</span>
              <b>~25%</b>
              <span>Quartile — stronger</span>
            </div>
            <div>
              <span className="sb-badge sb-badge--break">H</span>
              <b>~30%</b>
              <span>High — least payload, thick cushion</span>
            </div>
          </div>
          <p>
            Those percents are about recoverable <b>codewords</b>, not “any 30% of squares.” Detection
            still has to succeed, and some modules matter more than others. Survive scoring uses the
            same L/M/Q/H field maxima as a playable rule of thumb.
          </p>
        </section>

        <section className="sb-guide-section">
          <h2>6. What the scanner does</h2>
          <ol>
            <li>Find the three corners and estimate perspective</li>
            <li>Sample every module into a bit grid</li>
            <li>Read format info → unmask the data region</li>
            <li>Pull codewords, run Reed–Solomon</li>
            <li>Parse the bitstream back into text or bytes</li>
          </ol>
          <p>
            In Signal Break, that last step is live: after each flip, the maze is painted and decoded.
            <code>null</code> means the signal is gone.
          </p>
        </section>

        <section className="sb-guide-section">
          <h2>7. Advanced features (short list)</h2>
          <ul>
            <li>
              <b>Eight masks</b> — improve scan robustness under blur and uneven lighting.
            </li>
            <li>
              <b>Structured append</b> — one message split across multiple symbols.
            </li>
            <li>
              <b>ECI</b> — declare character sets (e.g. UTF-8) so scanners don’t guess.
            </li>
            <li>
              <b>Logo / artistic codes</b> — punch a hole, keep finders intact, lean on High EC —
              Survive with a designer’s instincts.
            </li>
            <li>
              <b>Hijack intuition</b> — scanners only care about the recovered bitstream. Two
              different messages can sit close or far apart in module space; Hijack cases make you
              walk that distance.
            </li>
          </ul>
        </section>

        <section className="sb-guide-section">
          <h2>8. How this maps to the disciplines</h2>
          <ul>
            <li>
              <b>Survive</b> — stay inside the EC cushion; bank score before decode fails.
            </li>
            <li>
              <b>Hijack</b> — change the recovered message; minimize flips vs par.
            </li>
            <li>
              <b>Kill Shot</b> — leave the cushion (or break detection) with as few flips as
              possible.
            </li>
            <li>
              <b>Cold Case</b> — start past the cushion; restore the original reading.
            </li>
          </ul>
        </section>

        <hr className="sb-rule" />

        <div className="sb-guide-footer">
          <button type="button" className="sb-cta" onClick={onBack}>
            Return to cover
          </button>
        </div>
      </div>
    </div>
  )
}
