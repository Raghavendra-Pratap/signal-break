import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { applyThemeToTileMaterials } from './useThemeMaterials'
import { useMazeGame } from './useMazeGame'

const TILE = 1

const landGeometry = new THREE.BoxGeometry(TILE * 0.96, 0.12, TILE * 0.96)
const grassGeometry = new THREE.BoxGeometry(TILE * 0.92, 1.05, TILE * 0.92)
const landMaterial = new THREE.MeshStandardMaterial({ color: '#c9b896', roughness: 0.92 })
const grassMaterial = new THREE.MeshStandardMaterial({ color: '#3d6b32', roughness: 0.86 })

export function MazeTiles() {
  const { grid, theme } = useMazeGame()
  const landRef = useRef<THREE.InstancedMesh>(null)
  const grassRef = useRef<THREE.InstancedMesh>(null)

  const maxCells = grid.length * (grid[0]?.length ?? 0)
  const origin = useMemo(() => {
    const ox = -(grid[0].length * TILE) / 2 + TILE / 2
    const oz = -(grid.length * TILE) / 2 + TILE / 2
    return { ox, oz }
  }, [grid])

  useLayoutEffect(() => {
    applyThemeToTileMaterials(theme, landMaterial, grassMaterial)
  }, [theme])

  useLayoutEffect(() => {
    const landMesh = landRef.current
    const grassMesh = grassRef.current
    if (!landMesh || !grassMesh) return

    const dummy = new THREE.Object3D()
    let landCount = 0
    let grassCount = 0

    for (let z = 0; z < grid.length; z++) {
      for (let x = 0; x < grid[z].length; x++) {
        const px = origin.ox + x * TILE
        const pz = origin.oz + z * TILE

        if (grid[z][x] === 1) {
          dummy.position.set(px, 0.52, pz)
          dummy.updateMatrix()
          grassMesh.setMatrixAt(grassCount++, dummy.matrix)
        } else {
          dummy.position.set(px, 0, pz)
          dummy.updateMatrix()
          landMesh.setMatrixAt(landCount++, dummy.matrix)
        }
      }
    }

    landMesh.count = landCount
    grassMesh.count = grassCount
    landMesh.instanceMatrix.needsUpdate = true
    grassMesh.instanceMatrix.needsUpdate = true
  }, [grid, origin])

  return (
    <group>
      <instancedMesh
        ref={landRef}
        args={[landGeometry, landMaterial, maxCells]}
        receiveShadow
        frustumCulled={false}
      />
      <instancedMesh
        ref={grassRef}
        args={[grassGeometry, grassMaterial, maxCells]}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
    </group>
  )
}
