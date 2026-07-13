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

const hexFloorGeometry = new THREE.CylinderGeometry(0.46, 0.48, LAND_THICKNESS, 6)
const columnGeometry = new THREE.CylinderGeometry(0.22, 0.28, WALL_HEIGHT, 6)
const landMaterial = new THREE.MeshStandardMaterial({ color: '#d4b896', roughness: 0.88 })
const wallMaterial = new THREE.MeshStandardMaterial({ color: '#a06840', roughness: 0.82 })

export function TempleMaze() {
  const { grid, theme } = useMazeGame()
  const { ox, oz, maxCells } = useMazeGridLayout()
  const floorRef = useRef<THREE.InstancedMesh>(null)
  const columnRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    applyThemeToTileMaterials(theme, landMaterial, wallMaterial)
    landMaterial.roughness = 0.88
    wallMaterial.roughness = 0.82
  }, [theme])

  useLayoutEffect(() => {
    const floorMesh = floorRef.current
    const columnMesh = columnRef.current
    if (!floorMesh || !columnMesh) return

    const dummy = new THREE.Object3D()
    let floorCount = 0
    let columnCount = 0

    for (let z = 0; z < grid.length; z++) {
      for (let x = 0; x < grid[z].length; x++) {
        const px = ox + x * TILE
        const pz = oz + z * TILE
        if (isCellFlipping(x, z)) continue
        if (grid[z][x] === 1) {
          dummy.position.set(px, WALL_CENTER_Y, pz)
          dummy.rotation.set(0, ((x + z) % 6) * (Math.PI / 3), 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          columnMesh.setMatrixAt(columnCount++, dummy.matrix)
        } else {
          dummy.position.set(px, LAND_CENTER_Y, pz)
          dummy.rotation.set(0, Math.PI / 6, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          floorMesh.setMatrixAt(floorCount++, dummy.matrix)
        }
      }
    }

    floorMesh.count = floorCount
    columnMesh.count = columnCount
    floorMesh.instanceMatrix.needsUpdate = true
    columnMesh.instanceMatrix.needsUpdate = true
  }, [grid, ox, oz])

  return (
    <group>
      <instancedMesh ref={floorRef} args={[hexFloorGeometry, landMaterial, maxCells]} receiveShadow frustumCulled={false} />
      <instancedMesh ref={columnRef} args={[columnGeometry, wallMaterial, maxCells]} castShadow receiveShadow frustumCulled={false} />
    </group>
  )
}
