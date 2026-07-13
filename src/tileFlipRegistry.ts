const flipping = new Set<string>()

export const TILE_FLIP_DURATION = 0.36

export function cellKey(x: number, z: number) {
  return `${x},${z}`
}

export function setCellFlipping(x: number, z: number, on: boolean) {
  const key = cellKey(x, z)
  if (on) flipping.add(key)
  else flipping.delete(key)
}

export function isCellFlipping(x: number, z: number) {
  return flipping.has(cellKey(x, z))
}

export function clearFlippingCells() {
  flipping.clear()
}
