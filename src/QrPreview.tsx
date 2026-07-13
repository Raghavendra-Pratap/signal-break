import { useMemo } from 'react'
import { matrixToDataUrl } from './qrMatrix'
import type { Matrix } from './types'

export function QrPreview({
  label,
  matrix,
  caption,
}: {
  label: string
  matrix: Matrix
  caption?: string
}) {
  const src = useMemo(() => matrixToDataUrl(matrix, 5, 2), [matrix])

  return (
    <div className="qr-preview">
      <p className="panel-label">{label}</p>
      {caption ? <p className="qr-caption">{caption}</p> : null}
      <img src={src} alt={label} className="qr-preview__img" />
    </div>
  )
}
