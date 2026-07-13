export type CharacterId = 'blockman'

export interface CharacterConfig {
  id: CharacterId
  label: string
  blurb: string
  accent: string
  scale: number
  faceOffset: number
  build: {
    shape: 'box'
    palette: { skin: number; primary: number; secondary: number }
  }
}

export const CHARACTERS: CharacterConfig[] = [
  {
    id: 'blockman',
    label: 'Blockman',
    blurb: 'Blocky procedural humanoid with box limbs.',
    accent: '#d9622b',
    scale: 1,
    faceOffset: 0,
    build: {
      shape: 'box',
      palette: { skin: 0xc98a5a, primary: 0xd9622b, secondary: 0x2b2b2b },
    },
  },
]

/** @deprecated use CHARACTERS */
export const CHARACTER_STYLES = CHARACTERS

export const CHARACTER_IDS = CHARACTERS.map((c) => c.id)

export function getCharacter(id: CharacterId): CharacterConfig {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0]
}

/** @deprecated use getCharacter */
export function getCharacterStyle(id: CharacterId): CharacterConfig {
  return getCharacter(id)
}

export function nextCharacterId(_id: CharacterId): CharacterId {
  return 'blockman'
}
