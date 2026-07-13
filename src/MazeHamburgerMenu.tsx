import { useEffect, useRef, useState } from 'react'
import {
  CAMERA_MODE_LABELS,
  CAMERA_MODE_SHORTCUTS,
  CAMERA_MODES,
} from './cameraConfig'
import { MAZE_ENVIRONMENTS } from './environments'
import { MAZE_THEMES } from './themes'
import { useMazeGame } from './useMazeGame'

export function MazeHamburgerMenu() {
  const {
    cameraMode,
    setCameraMode,
    environmentId,
    setEnvironment,
    environment,
    themeId,
    setTheme,
  } = useMazeGame()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className={`qr-maze-menu${open ? ' is-open' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="qr-maze-menu__trigger"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Scene options"
        title="Camera, environment & palette"
      >
        <span className="qr-maze-menu__bars" aria-hidden>
          <span />
          <span />
          <span />
        </span>
      </button>

      {open ? (
        <div className="qr-maze-menu__panel">
          <section className="qr-maze-menu__section">
            <p className="qr-maze-menu__label">Camera</p>
            <div className="qr-maze-menu__camera-row">
              {CAMERA_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={cameraMode === mode ? 'is-active' : ''}
                  onClick={() => {
                    setCameraMode(mode)
                    setOpen(false)
                  }}
                  title={`Shortcut: ${CAMERA_MODE_SHORTCUTS[mode]}`}
                >
                  {CAMERA_MODE_LABELS[mode]}
                </button>
              ))}
            </div>
          </section>

          <section className="qr-maze-menu__section">
            <p className="qr-maze-menu__label">Environment <kbd>V</kbd></p>
            <p className="qr-maze-menu__hint">{environment.blurb}</p>
            <div className="qr-maze-menu__list">
              {MAZE_ENVIRONMENTS.map((env) => (
                <button
                  key={env.id}
                  type="button"
                  className={environmentId === env.id ? 'is-active' : ''}
                  onClick={() => {
                    setEnvironment(env.id)
                    setOpen(false)
                  }}
                >
                  {env.label}
                </button>
              ))}
            </div>
          </section>

          <section className="qr-maze-menu__section">
            <p className="qr-maze-menu__label">Color palette</p>
            <div className="qr-maze-menu__themes">
              {MAZE_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  className={`qr-maze-menu__theme${themeId === theme.id ? ' is-active' : ''}`}
                  onClick={() => {
                    setTheme(theme.id)
                    setOpen(false)
                  }}
                  title={theme.label}
                >
                  <span className="qr-maze-menu__theme-preview">
                    <span style={{ background: theme.sky }} />
                    <span style={{ background: theme.land }} />
                    <span style={{ background: theme.wall }} />
                  </span>
                  <span>{theme.label}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  )
}
