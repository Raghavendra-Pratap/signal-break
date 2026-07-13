# Design Decisions

### Decode-based wins
**Chose** live scanner readout over matrix equality to a hand-built target.
**Reason:** Matches how QR codes work in the real world and matches the Signal Break prototype.

### Hijack as retune
**Chose** encode original + alternate target; win when decode equals the target.
**Reason:** Gives a clear “change the message” fantasy without inventing a separate puzzle language.

### Aerial as diff + optional hints
**Chose** highlight modules ≠ original, plus optional hint cells by case.
**Reason:** Players see damage clearly; hints stay optional and mode-aware.

### Persistence in the browser
**Chose** local progress (unlocks, results, discipline stats) over accounts.
**Reason:** Zero-backend demo; progress survives refresh.

### Flip stays ahead
**Chose** always flip the module you’re facing, including in top-down.
**Reason:** Keeps maze rules consistent (walls block; you aim, then flip).

### Top-down: strafe + turn keys
**Chose** movement that does not auto-change facing, with dedicated turn-left / turn-right.
**Reason:** You can step off a tile and still face it to flip — without special-casing underfoot edits.

### Branding
**Chose** Signal Break campaign identity inside “Signal Break — QR Maze.”
**Reason:** Product clarity without losing the maze framing.
