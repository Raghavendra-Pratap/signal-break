# Project Architecture

## Origin

A 2D HTML prototype defined the product (modes, cases, scoring). The 3D maze already had movement, cameras, and environments. The project ported the campaign into that play surface.

## Phased delivery (campaign)

| Phase | Scope | Outcome |
|-------|--------|---------|
| P0 | Encode from text + live decode | Maze grid is a real scannable symbol |
| P1 | Case model, 10 levels, scoring | Modes and ★ rules match the prototype |
| P2 | Screen flow + campaign state | Cover → map → play → result → final |
| P3 | Mode play loop in 3D | Lock-in / log wired to decode |
| P4 | Hints, give-up, aerial diff, copy | Assistive UX without changing rules |
| P5 | Docs + light persistence | Progress survives refresh |

## Later evolution (post-campaign)

- Field Ops hub (Tutorial / Campaign / disciplines)
- Discipline banks (≥5 authored) then endless generation + run points
- Top-down control refinement: move without auto-face; dedicated turn keys

## Scope decisions

| In v1 / shipped | Deferred |
|-----------------|----------|
| Decode-based wins, 10-case campaign | Multiplayer / shareable puzzle URLs |
| Persistence in the browser | Production host / public base path |
| Adapted campaign UI (not pixel-perfect HTML clone) | Extra sandbox site demos |
| Single avatar | Automated test suite as a gate |
