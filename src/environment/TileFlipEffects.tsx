import { useFrame } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import {
  clearFlippingCells,
  setCellFlipping,
  TILE_FLIP_DURATION,
} from '../tileFlipRegistry'
import { useMazeGame } from '../useMazeGame'
import { TILE, useMazeGridLayout } from '../useMazeGridLayout'
import { EnvironmentTileFlip } from './tileFlip/EnvironmentTileFlip'
import type { ActiveFlip } from './tileFlip/flipUtils'

export function TileFlipEffects() {
  const { lastTileFlip, theme, environmentId } = useMazeGame()
  const { ox, oz } = useMazeGridLayout()
  const [flips, setFlips] = useState<ActiveFlip[]>([])

  useEffect(() => {
    if (!lastTileFlip) return
    setFlips((prev) => {
      if (prev.some((f) => f.id === lastTileFlip.id)) return prev
      setCellFlipping(lastTileFlip.x, lastTileFlip.z, true)
      return [
        ...prev,
        {
          id: lastTileFlip.id,
          x: lastTileFlip.x,
          z: lastTileFlip.z,
          from: lastTileFlip.from,
          progress: 0,
        },
      ]
    })
  }, [lastTileFlip])

  useFrame((_, delta) => {
    setFlips((prev) => {
      if (prev.length === 0) return prev
      let changed = false
      const next = prev
        .map((flip) => {
          const progress = flip.progress + delta / TILE_FLIP_DURATION
          if (progress !== flip.progress) changed = true
          return { ...flip, progress }
        })
        .filter((flip) => {
          if (flip.progress >= 1) {
            setCellFlipping(flip.x, flip.z, false)
            changed = true
            return false
          }
          return true
        })
      return changed ? next : prev
    })
  })

  useEffect(() => () => clearFlippingCells(), [])

  return (
    <>
      {flips.map((flip) => (
        <EnvironmentTileFlip
          key={flip.id}
          environmentId={environmentId}
          flip={flip}
          worldX={ox + flip.x * TILE}
          worldZ={oz + flip.z * TILE}
          theme={theme}
        />
      ))}
    </>
  )
}
