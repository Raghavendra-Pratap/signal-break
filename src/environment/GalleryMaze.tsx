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

const floorGeometry = new THREE.BoxGeometry(TILE * 0.94, LAND_THICKNESS, TILE * 0.94)
const pillarGeometry = new THREE.CylinderGeometry(0.11, 0.14, WALL_HEIGHT, 10)
const landMaterial = new THREE.MeshStandardMaterial({ color: '#e8eef5', roughness: 0.28, metalness: 0.08 })
const wallMaterial = new THREE.MeshStandardMaterial({ color: '#8a9aaa', roughness: 0.35, metalness: 0.12 })

export function GalleryMaze() {
  const { grid, theme } = useMazeGame()
  const { ox, oz, maxCells } = useMazeGridLayout()
  const floorRef = useRef<THREE.InstancedMesh>(null)
  const pillarRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    applyThemeToTileMaterials(theme, landMaterial, wallMaterial)
    landMaterial.roughness = 0.28
    landMaterial.metalness = 0.08
    wallMaterial.roughness = 0.35
    wallMaterial.metalness = 0.12
  }, [theme])

  useLayoutEffect(() => {
    const floorMesh = floorRef.current
    const pillarMesh = pillarRef.current
    if (!floorMesh || !pillarMesh) return

    const dummy = new THREE.Object3D()
    let floorCount = 0
    let pillarCount = 0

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
          pillarMesh.setMatrixAt(pillarCount++, dummy.matrix)
        } else {
          dummy.position.set(px, LAND_CENTER_Y, pz)
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(1, 1, 1)
          dummy.updateMatrix()
          floorMesh.setMatrixAt(floorCount++, dummy.matrix)
        }
      }
    }

    floorMesh.count = floorCount
    pillarMesh.count = pillarCount
    floorMesh.instanceMatrix.needsUpdate = true
    pillarMesh.instanceMatrix.needsUpdate = true
  }, [grid, ox, oz])

  return (
    <group>
      <instancedMesh ref={floorRef} args={[floorGeometry, landMaterial, maxCells]} receiveShadow frustumCulled={false} />
      <instancedMesh ref={pillarRef} args={[pillarGeometry, wallMaterial, maxCells]} castShadow receiveShadow frustumCulled={false} />
    </group>
  )
}
