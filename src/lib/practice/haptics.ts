/**
 * Haptic feedback via the Vibration API.
 * Degrades gracefully on devices that don't support it.
 */

export function vibrateOnTap(): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(8)
  }
}

export function vibrateOnUndo(): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate([12, 8, 12])
  }
}

export function vibrateOnCompletion(): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate([30, 20, 30, 20, 80])
  }
}
