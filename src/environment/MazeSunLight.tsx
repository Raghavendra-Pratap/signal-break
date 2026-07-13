import { useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import type { MazeTheme } from '../themes'
import { useMazeWorld } from '../useMazeWorld'

/**
 * Directional sun with a shadow frustum sized to the full maze.
 * Default Three.js shadow bounds (±5) only cover the center of large QR grids.
 */
export function MazeSunLight({
  theme,
  intensityScale = 1,
}: {
  theme: MazeTheme
  intensityScale?: number
}) {
  const lightRef = useRef<THREE.DirectionalLight>(null)
  const { scene } = useThree()
  const { halfExtent, span, centerX, centerZ } = useMazeWorld()

  useLayoutEffect(() => {
    const light = lightRef.current
    if (!light) return

    scene.add(light.target)

    const [sx, sy, sz] = theme.sunPosition
    const len = Math.hypot(sx, sy, sz) || 1
    // Place the sun far enough that the whole maze sits in its beam.
    const distance = Math.max(span * 1.35, halfExtent * 2.4, 28)
    light.position.set(
      centerX + (sx / len) * distance,
      Math.max((sy / len) * distance, span * 0.85),
      centerZ + (sz / len) * distance,
    )
    light.target.position.set(centerX, 0, centerZ)
    light.target.updateMatrixWorld()

    const cam = light.shadow.camera
    const extent = halfExtent + 2.5
    cam.left = -extent
    cam.right = extent
    cam.top = extent
    cam.bottom = -extent
    cam.near = 0.5
    cam.far = distance + span * 2
    cam.updateProjectionMatrix()

    light.shadow.bias = -0.00025
    light.shadow.normalBias = 0.035

    return () => {
      scene.remove(light.target)
    }
  }, [centerX, centerZ, halfExtent, scene, span, theme.sunPosition])

  const mapSize = span > 36 ? 2048 : 1024

  return (
    <directionalLight
      ref={lightRef}
      intensity={theme.sunIntensity * intensityScale}
      castShadow
      shadow-mapSize={[mapSize, mapSize]}
    />
  )
}
