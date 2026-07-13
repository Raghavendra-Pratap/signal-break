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

const panelFloorGeometry = new THREE.BoxGeometry(TILE * 0.88, LAND_THICKNESS, TILE * 0.88)
const holoWallGeometry = new THREE.BoxGeometry(TILE * 0.78, WALL_HEIGHT, 0.06)
const landMaterial = new THREE.MeshStandardMaterial({
  color: '#1a1230',
  roughness: 0.3,
  metalness: 0.35,
  emissive: '#1a0830',
  emissiveIntensity: 0.15,
})
const wallMaterial = new THREE.MeshStandardMaterial({
  color: '#00e5ff',
  roughness: 0.15,
  metalness: 0.25,
  transparent: true,
  opacity: 0.72,
  emissive: '#00b8d4',
  emissiveIntensity: 0.65,
})

export function HologramMaze() {
  const { grid, theme } = useMazeGame()
  const { ox, oz, maxCells } = useMazeGridLayout()
  const floorRef = useRef<THREE.InstancedMesh>(null)
  const wallRef = useRef<THREE.InstancedMesh>(null)

  useLayoutEffect(() => {
    applyThemeToTileMaterials(theme, landMaterial, wallMaterial)
    landMaterial.metalness = 0.35
    wallMaterial.transparent = true
    wallMaterial.opacity = 0.72
  }, [theme])

  useLayoutEffect(() => {
    const floorMesh = floorRef.current
    const wallMesh = wallRef.current
    if (!floorMesh || !wallMesh) return

    const dummy = new THREE.Object3D()
    let floorCount = 0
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
          floorMesh.setMatrixAt(floorCount++, dummy.matrix)
        }
      }
    }

    floorMesh.count = floorCount
    wallMesh.count = wallCount
    floorMesh.instanceMatrix.needsUpdate = true
    wallMesh.instanceMatrix.needsUpdate = true
  }, [grid, ox, oz])

  return (
    <group>
      <instancedMesh ref={floorRef} args={[panelFloorGeometry, landMaterial, maxCells]} receiveShadow frustumCulled={false} />
      <instancedMesh ref={wallRef} args={[holoWallGeometry, wallMaterial, maxCells]} frustumCulled={false} />
    </group>
  )
}
