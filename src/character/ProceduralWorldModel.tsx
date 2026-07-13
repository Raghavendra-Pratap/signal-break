import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import type { CharacterConfig } from '../characters'
import { buildProceduralCharacter, updateProceduralRig } from './proceduralCharacter'

export function ProceduralWorldModel({
  config,
  movingRef,
  punchRef,
}: {
  config: CharacterConfig
  movingRef: RefObject<boolean>
  punchRef?: RefObject<number>
}) {
  const built = useMemo(() => buildProceduralCharacter(config.build), [config.build, config.id])
  const rigRef = useRef(built.rig)
  rigRef.current = built.rig

  useFrame((_, delta) => {
    updateProceduralRig(
      rigRef.current,
      movingRef.current ?? false,
      false,
      delta,
      punchRef?.current ?? 0,
    )
  })

  return <primitive object={built.group} />
}
