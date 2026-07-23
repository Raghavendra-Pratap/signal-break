import { useEffect, useRef } from 'react'
import {
  CAMERA_MODE_SHORTCUTS,
  cameraModeUsesPointerLock,
  MOUSE_SENSITIVITY,
  type CameraMode,
} from './cameraConfig'
import {
  groundMovementKeyToDirection,
  oppositeDirection,
  turnLeft,
  turnRight,
  yawToDirection,
} from './directionUtils'
import { movementYaw, readGroundYawFromCamera, sceneCamera } from './movementYaw'
import { isTouchPlayTarget } from './touchPlay'
import type { Direction } from './types'
import { useMazeGame } from './useMazeGame'

const ARROW_TO_DIR: Record<string, Direction> = {
  ArrowUp: 'north',
  ArrowDown: 'south',
  ArrowLeft: 'west',
  ArrowRight: 'east',
}

const KEY_TO_DIR: Record<string, Direction> = {
  ...ARROW_TO_DIR,
  w: 'north',
  s: 'south',
  a: 'west',
  d: 'east',
}

function groundYawForInput(): number {
  const camera = sceneCamera.current
  if (camera) {
    const yaw = readGroundYawFromCamera(camera)
    if (yaw !== null) return yaw
  }

  return movementYaw.current
}

/** Facing from the player's aim (updated immediately on turn / mouse look). */
function facingFromView(): Direction {
  return yawToDirection(movementYaw.current)
}

export function useMazeControls() {
  const {
    move,
    faceDirection,
    toggleFacingTile,
    reset,
    addLookDelta,
    cameraMode,
    setCameraMode,
    cycleCameraMode,
    cycleEnvironment,
    cycleTheme,
    toggleLightMode,
    setPointerLocked,
  } = useMazeGame()
  const cameraModeRef = useRef(cameraMode)
  const toggleRef = useRef(toggleFacingTile)
  const faceRef = useRef(faceDirection)
  const moveRef = useRef(move)
  cameraModeRef.current = cameraMode
  toggleRef.current = toggleFacingTile
  faceRef.current = faceDirection
  moveRef.current = move

  useEffect(() => {
    const stage = document.querySelector('.qr-maze-stage')
    if (!stage) return

    const touchPlay = isTouchPlayTarget()
    const getCanvas = () => stage.querySelector('canvas')

    const onPointerLockChange = () => {
      const canvas = getCanvas()
      setPointerLocked(Boolean(canvas && document.pointerLockElement === canvas))
    }

    const onMouseMove = (event: MouseEvent) => {
      if (touchPlay) return
      const canvas = getCanvas()
      if (!canvas || document.pointerLockElement !== canvas) return
      if (!cameraModeUsesPointerLock(cameraModeRef.current)) return
      addLookDelta(-event.movementX * MOUSE_SENSITIVITY, -event.movementY * MOUSE_SENSITIVITY)
    }

    const stageEl = stage as HTMLElement

    const onStageMouseDown = (event: Event) => {
      const mouse = event as MouseEvent
      const canvas = getCanvas()
      if (!canvas || mouse.target !== canvas) return

      const mode = cameraModeRef.current

      if (mode === 'orbit') {
        if (mouse.button === 2) {
          mouse.preventDefault()
          toggleRef.current()
        }
        return
      }

      if (mouse.button !== 0) return

      if (touchPlay) {
        // Touch Flip is on the overlay; avoid accidental toggles while dragging look.
        if (mode === 'topDown') {
          mouse.preventDefault()
          toggleRef.current()
        }
        return
      }

      if (cameraModeUsesPointerLock(mode)) {
        if (document.pointerLockElement === canvas) {
          mouse.preventDefault()
          toggleRef.current()
        } else {
          canvas.requestPointerLock()
        }
        return
      }

      mouse.preventDefault()
      toggleRef.current()
    }

    const onContextMenu = (event: Event) => {
      if (cameraModeRef.current === 'orbit') event.preventDefault()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const modeShortcut = Object.entries(CAMERA_MODE_SHORTCUTS).find(([, key]) => key === event.key)
      if (modeShortcut) {
        event.preventDefault()
        setCameraMode(modeShortcut[0] as CameraMode)
        return
      }
      if (event.key === 'c' || event.key === 'C') {
        event.preventDefault()
        cycleCameraMode()
        return
      }
      if (event.key === 't' || event.key === 'T') {
        event.preventDefault()
        cycleTheme()
        return
      }
      if (event.key === 'v' || event.key === 'V') {
        event.preventDefault()
        cycleEnvironment()
        return
      }
      if (event.key === 'l' || event.key === 'L') {
        event.preventDefault()
        toggleLightMode()
        return
      }

      const mode = cameraModeRef.current
      const key = event.key

      // 1st / 3rd: controls are relative to where the player is looking.
      if (mode === 'firstPerson' || mode === 'thirdPerson') {
        if (key === 'a' || key === 'A' || key === 'ArrowLeft') {
          event.preventDefault()
          faceRef.current(turnLeft(facingFromView()))
          return
        }
        if (key === 'd' || key === 'D' || key === 'ArrowRight') {
          event.preventDefault()
          faceRef.current(turnRight(facingFromView()))
          return
        }
        if (key === 'w' || key === 'W' || key === 'ArrowUp') {
          event.preventDefault()
          moveRef.current(facingFromView())
          return
        }
        if (key === 's' || key === 'S' || key === 'ArrowDown') {
          event.preventDefault()
          moveRef.current(oppositeDirection(facingFromView()))
          return
        }
      } else if (mode === 'topDown') {
        // Arrows / WASD: move only (facing unchanged). Q / E: turn in place.
        if (key === 'q' || key === 'Q') {
          event.preventDefault()
          faceRef.current(turnLeft(facingFromView()))
          return
        }
        if (key === 'e' || key === 'E') {
          event.preventDefault()
          faceRef.current(turnRight(facingFromView()))
          return
        }
        const direction = KEY_TO_DIR[key] ?? KEY_TO_DIR[key.toLowerCase()] ?? null
        if (direction) {
          event.preventDefault()
          moveRef.current(direction)
          return
        }
      } else if (mode === 'orbit') {
        // Q / E: turn in place. WASD / arrows: face that way and step.
        if (key === 'q' || key === 'Q') {
          event.preventDefault()
          faceRef.current(turnLeft(facingFromView()))
          return
        }
        if (key === 'e' || key === 'E') {
          event.preventDefault()
          faceRef.current(turnRight(facingFromView()))
          return
        }
        const direction = KEY_TO_DIR[key] ?? KEY_TO_DIR[key.toLowerCase()] ?? null
        if (direction) {
          event.preventDefault()
          moveRef.current(direction)
          return
        }
      } else {
        const direction = groundMovementKeyToDirection(key, groundYawForInput())
        if (direction) {
          event.preventDefault()
          moveRef.current(direction)
          return
        }
      }

      if (key === ' ') {
        event.preventDefault()
        toggleRef.current()
        return
      }
      if (key === 'r' || key === 'R') {
        event.preventDefault()
        reset()
      }
    }

    stageEl.addEventListener('mousedown', onStageMouseDown)
    stageEl.addEventListener('contextmenu', onContextMenu)
    document.addEventListener('pointerlockchange', onPointerLockChange)
    document.addEventListener('mousemove', onMouseMove)
    window.addEventListener('keydown', onKeyDown)

    return () => {
      stageEl.removeEventListener('mousedown', onStageMouseDown)
      stageEl.removeEventListener('contextmenu', onContextMenu)
      document.removeEventListener('pointerlockchange', onPointerLockChange)
      document.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [
    addLookDelta,
    cycleCameraMode,
    cycleEnvironment,
    cycleTheme,
    reset,
    setCameraMode,
    setPointerLocked,
    toggleLightMode,
  ])
}
