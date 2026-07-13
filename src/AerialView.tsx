import { useMemo, type CSSProperties } from 'react'
import { isHintCell, useMazeGame } from './useMazeGame'

export function AerialView() {
  const { grid, player, facing, theme, session, hintRevealed, original } = useMazeGame()

  const cells = useMemo(() => grid, [grid])

  return (
    <div
      className="aerial-view"
      style={{ '--aerial-hint': theme.aerialHint } as CSSProperties}
    >
      <p className="panel-label">Aerial maze</p>
      <div
        className="aerial-grid"
        style={{
          gridTemplateColumns: `repeat(${cells[0]?.length ?? 0}, 1fr)`,
        }}
      >
        {cells.map((row, z) =>
          row.map((cell, x) => {
            const isPlayer = player.x === x && player.z === z
            const isDiff = cell !== original[z][x]
            const isHint = isHintCell(session, hintRevealed, x, z, cells)
            return (
              <div
                key={`${x}-${z}`}
                style={{
                  background: isPlayer
                    ? theme.aerialPlayer
                    : cell === 1
                      ? theme.aerialWall
                      : theme.aerialLand,
                  ...(isHint
                    ? ({
                        '--aerial-hint': theme.aerialHint,
                      } as CSSProperties)
                    : null),
                }}
                className={[
                  'aerial-cell',
                  isPlayer ? `aerial-cell--player aerial-cell--facing-${facing}` : '',
                  isDiff && !isHint ? 'aerial-cell--diff' : '',
                  isHint ? 'aerial-cell--hint' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                title={isPlayer ? `${x}, ${z} · facing ${facing}` : `${x}, ${z}`}
              />
            )
          }),
        )}
      </div>
      <p className="aerial-legend">
        <span className="dot dot--land" style={{ background: theme.aerialLand }} /> land
        <span className="dot dot--grass" style={{ background: theme.aerialWall }} /> wall
        <span className="dot dot--player" style={{ background: theme.aerialPlayer }} /> you
        {hintRevealed && Object.keys(session.hintSet).length > 0 ? (
          <>
            {' '}
            <span className="dot dot--hint" style={{ background: theme.aerialHint }} /> hint
          </>
        ) : null}
      </p>
    </div>
  )
}
