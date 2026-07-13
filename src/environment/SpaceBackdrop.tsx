import { Sparkles, Stars } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

const SPACE_BG = '#04060f'
const NEBULA_INNER = '#1a1448'
const NEBULA_OUTER = '#060818'

function AmbientDust({ span }: { span: number }) {
  const points = useRef<THREE.Points>(null)
  const radius = span * 2.8
  const count = 900

  const positions = useMemo(() => {
    const data = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      data[i * 3] = (Math.random() - 0.5) * radius * 2
      data[i * 3 + 1] = Math.random() * span * 1.4 + 0.2
      data[i * 3 + 2] = (Math.random() - 0.5) * radius * 2
    }
    return data
  }, [count, radius, span])

  useFrame((_, delta) => {
    if (points.current) points.current.rotation.y += delta * 0.012
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#d6e4ff"
        size={0.07}
        transparent
        opacity={0.45}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

/** Deep-space starfield and drifting particles behind the maze. */
export function SpaceBackdrop({ span }: { span: number }) {
  const nebulaRef = useRef<THREE.Mesh>(null)
  const starRadius = Math.max(span * 5, 40)

  useFrame((_, delta) => {
    if (nebulaRef.current) nebulaRef.current.rotation.y += delta * 0.004
  })

  return (
    <group>
      <color attach="background" args={[SPACE_BG]} />

      <mesh ref={nebulaRef} frustumCulled={false}>
        <sphereGeometry args={[starRadius * 1.6, 48, 48]} />
        <meshBasicMaterial
          color={NEBULA_INNER}
          side={THREE.BackSide}
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </mesh>

      <mesh frustumCulled={false}>
        <sphereGeometry args={[starRadius * 2.2, 32, 32]} />
        <meshBasicMaterial color={NEBULA_OUTER} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      <Stars
        radius={starRadius}
        depth={60}
        count={5000}
        factor={3.8}
        saturation={0.15}
        fade
        speed={0.35}
      />

      <Sparkles
        count={140}
        scale={span * 2.2}
        size={2.4}
        speed={0.22}
        opacity={0.38}
        color="#9ec8ff"
      />
      <Sparkles
        count={70}
        scale={span * 1.6}
        size={3.2}
        speed={0.12}
        opacity={0.22}
        color="#d8a0ff"
      />

      <AmbientDust span={span} />
    </group>
  )
}

export const SPACE_FOG = '#0a0f1e'
