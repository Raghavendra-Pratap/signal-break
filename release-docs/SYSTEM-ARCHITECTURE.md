# System Architecture

## Component breakdown

| Component | Responsibility |
|-----------|----------------|
| Campaign shell | Screens, track selection, unlocks, results, discipline stats, persistence |
| Play session | Live maze grid, player, facing, flip, hints, mission eligibility |
| Maze scene | Cameras, environment, character, flip feedback, hint markers |
| Mission HUD | Briefing, decode status, aerial, previews, lock-in / give-up |
| Encode / decode services | Text → module matrix; matrix → scanner payload (or failure) |
| Scoring | Stars for campaign cases; run points for discipline tracks |
| Case generation | Authored cases; seeded procedural cases after the discipline bank |

## Data flow

```mermaid
flowchart LR
  CaseDef[Case definition] --> Session[Play session grid]
  Session --> Flip[Player flips module ahead]
  Flip --> Decode[Live decode]
  Decode --> HUD[Status / eligibility]
  HUD --> Score[Stars or run points]
  Score --> Persist[Browser progress]
  Persist --> Campaign[Unlocks / hub scores]
```

## Integration points

- Client-only — no backend
- Browser storage for campaign unlock, results, tutorial flag, discipline best/last
- Static build suitable for static hosting

## Structural choices

- Separate campaign provider from play-session provider so screens and maze lifecycle stay clear
- Decode after flips (not every frame)
- Camera-specific input: top-down strafes without auto-turning; turn keys change facing only
