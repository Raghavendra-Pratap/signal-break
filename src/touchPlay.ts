export type TouchControlMode = 'simple' | 'immersive'

const STORAGE_KEY = 'signal-break-touch-mode'

export function isTouchPlayTarget(): boolean {
  if (typeof window === 'undefined') return false
  if (navigator.maxTouchPoints > 0) return true
  try {
    return window.matchMedia('(pointer: coarse)').matches
  } catch {
    return false
  }
}

export function loadTouchControlMode(): TouchControlMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === 'immersive' || raw === 'simple') return raw
  } catch {
    // ignore
  }
  return 'simple'
}

export function saveTouchControlMode(mode: TouchControlMode) {
  try {
    localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    // ignore
  }
}
