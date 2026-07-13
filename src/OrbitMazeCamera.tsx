import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import { useMazeWorld } from './useMazeWorld'

const ORBIT_FOV = 58

export function OrbitMazeCamera() {
  const { centerX, centerZ, halfExtent, span } = useMazeWorld()
  const { camera, size } = useThree()
  const controlsRef = useRef<OrbitControlsImpl>(null)

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return

    const radius = halfExtent * 1.55 + 6
    camera.fov = ORBIT_FOV
    camera.aspect = size.width / Math.max(size.height, 1)
    camera.near = 0.1
    camera.far = radius * 4 + halfExtent * 2
    camera.position.set(centerX + radius * 0.85, radius * 0.72, centerZ + radius * 0.85)
    camera.up.set(0, 1, 0)
    camera.lookAt(centerX, 0.35, centerZ)
    camera.updateProjectionMatrix()

    if (controlsRef.current) {
      controlsRef.current.target.set(centerX, 0.35, centerZ)
      controlsRef.current.update()
    }
  }, [camera, centerX, centerZ, halfExtent, size.width, size.height])

  useFrame(() => {
    if (controlsRef.current) {
      controlsRef.current.update()
    }
    // Top-down facing: Q/E only. Orbit: WASD faces on step; Q/E turn in place.
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan
      panSpeed={0.6}
      minDistance={halfExtent * 0.65 + 2}
      maxDistance={span * 2.5 + 12}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2 - 0.06}
      rotateSpeed={0.7}
    />
  )
}
