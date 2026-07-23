import { useEffect, useRef, useState } from 'react'
import { MOUSE_SENSITIVITY } from './cameraConfig'
import { oppositeDirection, turnLeft, turnRight, yawToDirection } from './directionUtils'
import { movementYaw } from './movementYaw'
import type { Direction } from './types'
import {
  isTouchPlayTarget,
  loadTouchControlMode,
  saveTouchControlMode,
  type TouchControlMode,
} from './touchPlay'
import { useMazeGame } from './useMazeGame'

const STICK_DEADZONE = 0.28
const STEP_MS = 140

const ABS_DIRS: Record<string, Direction> = {
  n: 'north',
  s: 'south',
  w: 'west',
  e: 'east',
}

function facingFromView(): Direction {
  return yawToDirection(movementYaw.current)
}

export function MobileControls() {
  const enabled = isTouchPlayTarget()
  const {
    move,
    faceDirection,
    toggleFacingTile,
    setCameraMode,
    addLookDelta,
    cameraMode,
    sessionComplete,
  } = useMazeGame()
  const [mode, setMode] = useState<TouchControlMode>(() =>
    enabled ? loadTouchControlMode() : 'simple',
  )
  const held = useRef<string | null>(null)
  const stepTimer = useRef(0)
  const knobRef = useRef<HTMLDivElement>(null)
  const stickRef = useRef<HTMLDivElement>(null)
  const lookLast = useRef<{ x: number; y: number } | null>(null)
  const cameraModeRef = useRef(cameraMode)
  cameraModeRef.current = cameraMode

  useEffect(() => {
    if (!enabled) return
    document.body.classList.add('has-touch-play')
    return () => document.body.classList.remove('has-touch-play')
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    if (mode === 'simple') setCameraMode('topDown')
    else if (cameraModeRef.current === 'topDown' || cameraModeRef.current === 'orbit') {
      setCameraMode('thirdPerson')
    }
  }, [enabled, mode, setCameraMode])

  useEffect(() => {
    return () => {
      if (stepTimer.current) window.clearTimeout(stepTimer.current)
    }
  }, [])

  if (!enabled || sessionComplete) return null

  const clearStep = () => {
    if (stepTimer.current) {
      window.clearTimeout(stepTimer.current)
      stepTimer.current = 0
    }
  }

  const doMove = (code: string) => {
    const cam = cameraModeRef.current
    if (cam === 'firstPerson' || cam === 'thirdPerson') {
      if (code === 'n') move(facingFromView())
      else if (code === 's') move(oppositeDirection(facingFromView()))
      else if (code === 'w') faceDirection(turnLeft(facingFromView()))
      else if (code === 'e') faceDirection(turnRight(facingFromView()))
      return
    }
    const abs = ABS_DIRS[code]
    if (abs) move(abs)
  }

  const hold = (code: string) => {
    held.current = code
    doMove(code)
    clearStep()
    const tick = () => {
      if (!held.current) return
      doMove(held.current)
      stepTimer.current = window.setTimeout(tick, STEP_MS)
    }
    stepTimer.current = window.setTimeout(tick, STEP_MS)
  }

  const release = (code: string) => {
    if (held.current === code) {
      held.current = null
      clearStep()
    }
  }

  const setControlMode = (next: TouchControlMode) => {
    setMode(next)
    saveTouchControlMode(next)
    held.current = null
    clearStep()
  }

  const applyStick = (nx: number, ny: number) => {
    const mag = Math.hypot(nx, ny)
    const knob = knobRef.current
    const stick = stickRef.current
    if (knob && stick) {
      const max = stick.clientWidth * 0.32
      knob.style.transform = `translate(${nx * max}px, ${ny * max}px)`
    }
    if (mag < STICK_DEADZONE) {
      held.current = null
      clearStep()
      return
    }
    let code: string
    if (Math.abs(ny) >= Math.abs(nx)) code = ny < 0 ? 'n' : 's'
    else code = nx < 0 ? 'w' : 'e'
    if (held.current !== code) {
      held.current = null
      clearStep()
      hold(code)
    }
  }

  const onStickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'immersive') return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    applyStick(Math.max(-1, Math.min(1, nx)), Math.max(-1, Math.min(1, ny)))
  }

  const onStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
    applyStick(Math.max(-1, Math.min(1, nx)), Math.max(-1, Math.min(1, ny)))
  }

  const onStickUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    held.current = null
    clearStep()
    if (knobRef.current) knobRef.current.style.transform = 'translate(0, 0)'
  }

  const onLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'immersive') return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    lookLast.current = { x: e.clientX, y: e.clientY }
  }

  const onLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!lookLast.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const dx = e.clientX - lookLast.current.x
    const dy = e.clientY - lookLast.current.y
    lookLast.current = { x: e.clientX, y: e.clientY }
    addLookDelta(-dx * MOUSE_SENSITIVITY * 18, -dy * MOUSE_SENSITIVITY * 18)
  }

  return (
    <div className="sb-mobile">
      {mode === 'immersive' ? (
        <div
          className="sb-look-zone"
          aria-label="Drag to look"
          onPointerDown={onLookDown}
          onPointerMove={onLookMove}
          onPointerUp={() => {
            lookLast.current = null
          }}
          onPointerCancel={() => {
            lookLast.current = null
          }}
        />
      ) : null}

      <div className="sb-mobile-mode" role="group" aria-label="Touch control mode">
        <button
          type="button"
          className={mode === 'simple' ? 'is-active' : undefined}
          onClick={() => setControlMode('simple')}
        >
          Simple
        </button>
        <button
          type="button"
          className={mode === 'immersive' ? 'is-active' : undefined}
          onClick={() => setControlMode('immersive')}
        >
          Immersive
        </button>
      </div>

      <div className={`sb-mobile-pad ${mode === 'simple' ? 'is-dpad' : 'is-stick'}`}>
        <div className="sb-dpad">
          {(
            [
              ['n', 'n', 'North'],
              ['w', 'w', 'West'],
              ['e', 'e', 'East'],
              ['s', 's', 'South'],
            ] as const
          ).map(([cls, code, label]) => (
            <button
              key={code}
              type="button"
              className={cls}
              aria-label={label}
              onPointerDown={(e) => {
                e.preventDefault()
                e.currentTarget.setPointerCapture(e.pointerId)
                hold(code)
              }}
              onPointerUp={(e) => {
                e.preventDefault()
                release(code)
              }}
              onPointerCancel={() => release(code)}
            >
              {cls === 'n' ? '▲' : cls === 's' ? '▼' : cls === 'w' ? '◀' : '▶'}
            </button>
          ))}
        </div>
        <div
          className="sb-stick"
          ref={stickRef}
          onPointerDown={onStickDown}
          onPointerMove={onStickMove}
          onPointerUp={onStickUp}
          onPointerCancel={onStickUp}
        >
          <div className="sb-stick-knob" ref={knobRef} />
        </div>
      </div>

      <div className="sb-mobile-actions">
        <button
          type="button"
          onClick={() => faceDirection(turnLeft(facingFromView()))}
          aria-label="Turn left"
        >
          Turn L
        </button>
        <button
          type="button"
          onClick={() => faceDirection(turnRight(facingFromView()))}
          aria-label="Turn right"
        >
          Turn R
        </button>
        <button type="button" className="primary" onClick={() => toggleFacingTile()}>
          Flip
        </button>
      </div>
    </div>
  )
}
