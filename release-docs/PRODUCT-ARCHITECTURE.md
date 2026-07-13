# Product Architecture

## What it is / who it’s for

A browser puzzle that makes QR error correction tangible. Built for curious builders and demo audiences who want to *feel* why some codes survive damage and others don’t.

## Feature hierarchy

1. **Field Ops hub** — choose Tutorial, Campaign, or a single discipline
2. **Play surface** — 3D maze + aerial map + live decoded readout
3. **Disciplines** — Survive / Hijack / Kill Shot / Cold Case (plus tutorial drills)
4. **Progression** — campaign stars & unlocks; discipline banks then endless runs with best/last points
5. **Presentation** — cameras, environments, palettes; optional hints / diff map

## User journey

```
Cover → Field Ops
  → Tutorial (practice flips → mini Survive)
  → Campaign (Case Files → 3D play → result → next / final report)
  → Discipline (authored bank → endless generated cases; score best/last)
```

In a case: spawn on land → move → flip the module ahead → watch decode & status → lock in / log when the mission condition holds.

## Product decisions

- Win on **live decode**, not matrix equality to a precomputed maze
- Four modes mirror how people think about QR damage vs retuning vs restore
- Campaign stays a curated 10-case arc; disciplines go endless after a bank
- In-app QR field guide from Cover for players who want the “why”
