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

const landGeometry = new THREE.BoxGeometry(TILE * 0.96, LAND_THICKNESS, TILE * 0.96)
const wallGeometry = new THREE.BoxGeometry(TILE * 0.92, WALL_HEIGHT, TILE * 0.92)
const landMaterial = new THREE.MeshStandardMaterial({ color: '#c9b896', roughness: 0.92 })
const wallMaterial = new THREE.MeshStandardMaterial({ color: '#3d6b32', roughness: 0.86 })

export function BlockMaze() {
  const { grid, theme } = useMazeGame()
  const { ox, oz, maxCells } = useMazeGridLayout()
  const landRef = useRef<THREE.InstancedMesh>(null)
  const wallRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    applyThemeToTileMaterials(theme, landMaterial, wallMaterial)
  }, [theme])

  useLayoutEffect(() => {
    const landMesh = landRef.current
    const wallMesh = wallRef.current
    if (!landMesh || !wallMesh) return

    const dummy = new THREE.Object3D()
    let landCount = 0
    let wallCount = 0

    for (let z = 0; z < grid.length; z++) {
      for (let x = 0; x < grid[z].length; x++) {
        const px = ox + x * TILE
        const pz = oz + z * TILE
        if (isCellFlipping(x, z)) continue
        if (grid[z][x] === 1) {
          dummy.position.set(px, WALL_CENTER_Y, pz)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          wallMesh.setMatrixAt(wallCount++, dummy.matrix)
        } else {
          dummy.position.set(px, LAND_CENTER_Y, pz)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          landMesh.setMatrixAt(landCount++, dummy.matrix)
        }
      }
    }

    landMesh.count = landCount
    wallMesh.count = wallCount
    landMesh.instanceMatrix.needsUpdate = true
    wallMesh.instanceMatrix.needsUpdate = true
  }, [grid, ox, oz])

  return (
    <group>
      <instancedMesh ref={landRef} args={[landGeometry, landMaterial, maxCells]} receiveShadow frustumCulled={false} />
      <instancedMesh ref={wallRef} args={[wallGeometry, wallMaterial, maxCells]} castShadow receiveShadow frustumCulled={false} />
    </group>
  )
}
