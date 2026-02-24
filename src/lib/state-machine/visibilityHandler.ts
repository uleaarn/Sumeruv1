import type { RitualStateMachine } from './ritualStateMachine'

/**
 * Wires the Page Visibility API to the state machine.
 * Called once from RitualProvider on mount; returns cleanup function.
 */
export function attachVisibilityHandler(machine: RitualStateMachine): () => void {
  const handler = () => {
    if (document.visibilityState === 'hidden') {
      machine.send({ type: 'SUSPEND' })
    } else if (document.visibilityState === 'visible') {
      machine.send({ type: 'RESUME' })
    }
  }

  document.addEventListener('visibilitychange', handler)
  return () => document.removeEventListener('visibilitychange', handler)
}

/**
 * Wires the Wake Lock API for keeping the screen on during practice.
 * Returns an object with acquire/release methods for external control.
 */
export function createWakeLockController() {
  let wakeLock: WakeLockSentinel | null = null

  async function acquire(): Promise<void> {
    if (!('wakeLock' in navigator)) return
    try {
      wakeLock = await navigator.wakeLock.request('screen')
      wakeLock.addEventListener('release', () => {
        wakeLock = null
      })
    } catch {
      // Graceful degradation — device may not support it
    }
  }

  async function release(): Promise<void> {
    if (wakeLock) {
      await wakeLock.release()
      wakeLock = null
    }
  }

  return { acquire, release }
}
