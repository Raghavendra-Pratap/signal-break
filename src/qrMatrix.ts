import qrcode from 'qrcode-generator'
import type { EcLevel, Matrix } from './types'

function getQrFactory() {
  const factory = (qrcode as unknown as { default?: typeof qrcode }).default ?? qrcode
  return factory
}

export function matrixFromText(
  text: string,
  errorCorrection: EcLevel = 'M',
  typeNumber = 0,
): Matrix {
  const factory = getQrFactory()
  // qrcode-generator TypeNumber is a numeric literal union; cases pass 0–4.
  const qr = factory(typeNumber as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10, errorCorrection)
  qr.addData(text)
  qr.make()
  const size = qr.getModuleCount()
  const matrix: Matrix = []

  for (let row = 0; row < size; row++) {
    const line: Matrix[number] = []
    for (let col = 0; col < size; col++) {
      line.push(qr.isDark(row, col) ? 1 : 0)
    }
    matrix.push(line)
  }

  return matrix
}

/** @deprecated Prefer matrixFromText — kept for URL sandbox / docs. */
export function matrixFromUrl(url: string, errorCorrection: EcLevel = 'M'): Matrix {
  return matrixFromText(url, errorCorrection, 0)
}

export function hammingDistance(a: Matrix, b: Matrix): number {
  let d = 0
  const size = Math.min(a.length, b.length)
  for (let z = 0; z < size; z++) {
    const cols = Math.min(a[z].length, b[z].length)
    for (let x = 0; x < cols; x++) {
      if (a[z][x] !== b[z][x]) d++
    }
  }
  return d
}

export function diffCount(a: Matrix, b: Matrix): number {
  return hammingDistance(a, b)
}

export function cloneMatrix(matrix: Matrix): Matrix {
  return matrix.map((row) => [...row] as Matrix[number])
}

export function matricesEqual(a: Matrix, b: Matrix): boolean {
  if (a.length !== b.length || a[0]?.length !== b[0]?.length) return false
  for (let z = 0; z < a.length; z++) {
    for (let x = 0; x < a[z].length; x++) {
      if (a[z][x] !== b[z][x]) return false
    }
  }
  return true
}

export function matchScore(current: Matrix, target: Matrix): number {
  const size = Math.min(current.length, target.length)
  let match = 0
  let total = 0
  for (let z = 0; z < size; z++) {
    for (let x = 0; x < size; x++) {
      total++
      if (current[z][x] === target[z][x]) match++
    }
  }
  return total === 0 ? 0 : Math.round((match / total) * 100)
}

export function matrixToDataUrl(matrix: Matrix, pixelSize = 5, quiet = 2): string {
  const rows = matrix.length
  const cols = matrix[0]?.length ?? 0
  const w = (cols + quiet * 2) * pixelSize
  const h = (rows + quiet * 2) * pixelSize
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#f4f0e6'
  ctx.fillRect(0, 0, w, h)

  for (let z = 0; z < rows; z++) {
    for (let x = 0; x < cols; x++) {
      ctx.fillStyle = matrix[z][x] === 1 ? '#1a1a1a' : '#f4f0e6'
      ctx.fillRect((x + quiet) * pixelSize, (z + quiet) * pixelSize, pixelSize, pixelSize)
    }
  }

  return canvas.toDataURL('image/png')
}

export function corruptMatrix(source: Matrix, flips: Array<[number, number]>): Matrix {
  const next = cloneMatrix(source)
  for (const [x, z] of flips) {
    if (next[z]?.[x] !== undefined) {
      next[z][x] = next[z][x] === 1 ? 0 : 1
    }
  }
  return next
}

export function findSpawn(matrix: Matrix): { x: number; z: number } {
  const mid = Math.floor(matrix.length / 2)
  for (let z = mid; z < matrix.length; z++) {
    for (let x = 0; x < matrix[z].length; x++) {
      if (matrix[z][x] === 0) return { x, z }
    }
  }
  for (let z = 0; z < matrix.length; z++) {
    for (let x = 0; x < matrix[z].length; x++) {
      if (matrix[z][x] === 0) return { x, z }
    }
  }
  return { x: 0, z: 0 }
}
