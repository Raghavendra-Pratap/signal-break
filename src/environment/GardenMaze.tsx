import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { isCellFlipping } from '../tileFlipRegistry'
import { applyThemeToTileMaterials } from '../useThemeMaterials'
import { useMazeGame } from '../useMazeGame'
import {
  LAND_CENTER_Y,
  LAND_THICKNESS,
  TILE,
  WALL_CENTER_Y,
  WALL_HEIGHT,
  useMazeGridLayout,
} from '../useMazeGridLayout'

const HEDGE_RADIUS = 0.46
const hedgeScaleY = WALL_HEIGHT / (HEDGE_RADIUS * 2)

const stoneGeometry = new THREE.CylinderGeometry(0.4, 0.42, LAND_THICKNESS, 14)
const hedgeGeometry = new THREE.SphereGeometry(HEDGE_RADIUS, 10, 8)
const landMaterial = new THREE.MeshStandardMaterial({ color: '#b8a888', roughness: 0.92 })
const wallMaterial = new THREE.MeshStandardMaterial({ color: '#3d6b32', roughness: 0.88 })

export function GardenMaze() {
  const { grid, theme } = useMazeGame()
  const { ox, oz, maxCells } = useMazeGridLayout()
  const stoneRef = useRef<THREE.InstancedMesh>(null)
  const hedgeRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    applyThemeToTileMaterials(theme, landMaterial, wallMaterial)
    landMaterial.roughness = 0.92
    wallMaterial.roughness = 0.88
  }, [theme])

  useLayoutEffect(() => {
    const stoneMesh = stoneRef.current
    const hedgeMesh = hedgeRef.current
    if (!stoneMesh || !hedgeMesh) return

    const dummy = new THREE.Object3D()
    let stoneCount = 0
    let hedgeCount = 0

    for (let z = 0; z < grid.length; z++) {
      for (let x = 0; x < grid[z].length; x++) {
        const px = ox + x * TILE
        const pz = oz + z * TILE
        if (isCellFlipping(x, z)) continue
        const wobble = ((x * 17 + z * 31) % 7) * 0.004
        if (grid[z][x] === 1) {
          dummy.position.set(px, WALL_CENTER_Y + wobble, pz)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1.02, hedgeScaleY + wobble, 1.02)
          dummy.updateMatrix()
          hedgeMesh.setMatrixAt(hedgeCount++, dummy.matrix)
        } else {
          dummy.position.set(px, LAND_CENTER_Y, pz)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          stoneMesh.setMatrixAt(stoneCount++, dummy.matrix)
        }
      }
    }

    stoneMesh.count = stoneCount
    hedgeMesh.count = hedgeCount
    stoneMesh.instanceMatrix.needsUpdate = true
    hedgeMesh.instanceMatrix.needsUpdate = true
  }, [grid, ox, oz])

  return (
    <group>
      <instancedMesh ref={stoneRef} args={[stoneGeometry, landMaterial, maxCells]} receiveShadow frustumCulled={false} />
      <instancedMesh ref={hedgeRef} args={[hedgeGeometry, wallMaterial, maxCells]} castShadow receiveShadow frustumCulled={false} />
    </group>
  )
}
