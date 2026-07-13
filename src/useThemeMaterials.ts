import { useMemo } from 'react'
import * as THREE from 'three'
import { getFirstPersonPalette } from './character/firstPersonStyle'
import type { MazeTheme } from './themes'
import { useMazeGame } from './useMazeGame'

export function useCharacterMaterials() {
  const { theme } = useMazeGame()

  return useMemo(() => {
    const skin = new THREE.MeshStandardMaterial({
      color: theme.character.skin,
      roughness: 0.78,
      metalness: 0.04,
    })
    const shirt = new THREE.MeshStandardMaterial({
      color: theme.character.shirt,
      roughness: 0.88,
      metalness: 0.02,
    })
    const shirtDark = new THREE.MeshStandardMaterial({
      color: theme.character.shirtDark,
      roughness: 0.9,
      metalness: 0.02,
    })
    const pants = new THREE.MeshStandardMaterial({
      color: theme.character.pants,
      roughness: 0.92,
      metalness: 0.02,
    })
    const shoe = new THREE.MeshStandardMaterial({
      color: theme.character.shoe,
      roughness: 0.85,
      metalness: 0.08,
    })

    return { skin, shirt, shirtDark, pants, shoe }
  }, [theme])
}

export function useFirstPersonMaterials() {
  const { character } = useMazeGame()
  const palette = useMemo(() => getFirstPersonPalette(character), [character])

  return useMemo(() => {
    const skin = new THREE.MeshStandardMaterial({
      color: palette.skin,
      roughness: palette.limbShape === 'box' ? 0.4 : 0.78,
      metalness: palette.skinMetalness,
    })
    const suit = new THREE.MeshStandardMaterial({
      color: palette.primary,
      roughness: 0.82,
      metalness: palette.primaryMetalness,
    })
    const suitDark = new THREE.MeshStandardMaterial({
      color: palette.secondary,
      roughness: 0.88,
      metalness: palette.primaryMetalness,
    })
    const accent = new THREE.MeshStandardMaterial({
      color: palette.accent,
      emissive: palette.accent,
      emissiveIntensity: palette.limbShape === 'box' ? 0.35 : 0.12,
      roughness: 0.35,
      metalness: 0.2,
    })
    const shoe = new THREE.MeshStandardMaterial({
      color: palette.secondary,
      roughness: 0.85,
      metalness: 0.12,
    })

    return { skin, suit, suitDark, accent, shoe, palette }
  }, [palette])
}

export type CharacterMaterials = ReturnType<typeof useCharacterMaterials>
export type FirstPersonMaterials = ReturnType<typeof useFirstPersonMaterials>

export function applyThemeToTileMaterials(
  theme: MazeTheme,
  landMaterial: THREE.MeshStandardMaterial,
  wallMaterial: THREE.MeshStandardMaterial,
) {
  landMaterial.color.set(theme.land)
  landMaterial.roughness = theme.landRoughness
  landMaterial.metalness = theme.landMetalness
  landMaterial.emissive.set(theme.landEmissive)
  landMaterial.emissiveIntensity = theme.landEmissiveIntensity

  wallMaterial.color.set(theme.wall)
  wallMaterial.roughness = theme.wallRoughness
  wallMaterial.metalness = theme.wallMetalness
  wallMaterial.emissive.set(theme.wallEmissive)
  wallMaterial.emissiveIntensity = theme.wallEmissiveIntensity
}
