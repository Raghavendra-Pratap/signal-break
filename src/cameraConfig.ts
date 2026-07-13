/** Vertical FOV — wide-angle for immersive peripheral vision (~165° horizontal on 16:9). */
export const CAMERA_VERTICAL_FOV = 118

export const MOUSE_SENSITIVITY = 0.0022
export const MAX_LOOK_PITCH = 0.42
export const MIN_LOOK_PITCH = -0.28

export type CameraMode = 'firstPerson' | 'thirdPerson' | 'topDown' | 'orbit'

export const CAMERA_MODES: CameraMode[] = ['firstPerson', 'thirdPerson', 'topDown', 'orbit']

export const CAMERA_MODE_LABELS: Record<CameraMode, string> = {
  firstPerson: '1st person',
  thirdPerson: '3rd person',
  topDown: 'Top down',
  orbit: 'Orbit',
}

export const CAMERA_MODE_SHORTCUTS: Record<CameraMode, string> = {
  firstPerson: '1',
  thirdPerson: '2',
  topDown: '3',
  orbit: '4',
}

export function cameraModeUsesPointerLock(mode: CameraMode) {
  return mode === 'firstPerson' || mode === 'thirdPerson'
}
