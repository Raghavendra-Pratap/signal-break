import jsQR from 'jsqr'
import type { Matrix } from './types'

/** Render matrix to ImageData and decode with jsQR. Returns payload text or null. */
export function decodeMatrix(matrix: Matrix, quiet = 4, pixelSize = 8): string | null {
  const size = matrix.length
  if (size === 0) return null

  const w = (size + quiet * 2) * pixelSize
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = w
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, w, w)
  ctx.fillStyle = '#000000'

  for (let z = 0; z < size; z++) {
    for (let x = 0; x < size; x++) {
      if (matrix[z][x] === 1) {
        ctx.fillRect((x + quiet) * pixelSize, (z + quiet) * pixelSize, pixelSize, pixelSize)
      }
    }
  }

  const image = ctx.getImageData(0, 0, w, w)
  const result = jsQR(image.data, w, w)
  return result?.data ?? null
}
