import { useMemo } from 'react'
import * as THREE from 'three'
import type { MazeEnvironmentId } from '../environments'
import { useMazeGame } from '../useMazeGame'
import { useMazeGridLayout } from '../useMazeGridLayout'

export function EnvironmentGround({ environmentId }: { environmentId: MazeEnvironmentId }) {
  const { theme } = useMazeGame()
  const { span } = useMazeGridLayout()

  const material = useMemo(() => {
    const base = new THREE.MeshStandardMaterial({
      color: theme.hemisphereGround,
      roughness: 0.95,
      metalness: environmentId === 'hologram' ? 0.2 : 0.05,
    })
    if (environmentId === 'hologram') {
      base.emissive.set(theme.wallEmissive)
      base.emissiveIntensity = 0.04
    } else {
      base.emissive.set(theme.landEmissive)
      base.emissiveIntensity = theme.landEmissiveIntensity * 0.35
    }
    return base
  }, [environmentId, theme])

  const size = span + 6

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow material={material}>
      <planeGeometry args={[size, size]} />
    </mesh>
  )
}
