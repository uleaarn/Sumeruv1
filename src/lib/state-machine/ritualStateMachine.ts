import type { RitualState, RitualEvent, ThresholdVariant } from '@/types/ritual'

/**
 * Pure state machine class — no React dependencies, no side effects.
 * Navigation side effects are handled by RitualContext watching state changes.
 */
export class RitualStateMachine {
  private state: RitualState = 'WORLD'
  private _thresholdVariant: ThresholdVariant = 'default'
  private listeners: Array<(s: RitualState) => void> = []

  getState(): RitualState {
    return this.state
  }

  getThresholdVariant(): ThresholdVariant {
    return this._thresholdVariant
  }

  subscribe(fn: (s: RitualState) => void): () => void {
    this.listeners.push(fn)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn)
    }
  }

  private notify(): void {
    this.listeners.forEach((l) => l(this.state))
  }

  send(event: RitualEvent): void {
    const { next, thresholdVariant } = this.transition(this.state, event, this._thresholdVariant)
    if (thresholdVariant !== undefined) {
      this._thresholdVariant = thresholdVariant
    }
    if (next !== this.state) {
      this.state = next
      this.notify()
    }
  }

  private transition(
    state: RitualState,
    event: RitualEvent,
    currentVariant: ThresholdVariant
  ): { next: RitualState; thresholdVariant?: ThresholdVariant } {
    switch (state) {
      case 'WORLD':
        if (event.type === 'START_PRACTICE') {
          return { next: 'THRESHOLD', thresholdVariant: currentVariant }
        }
        break

      case 'THRESHOLD':
        if (event.type === 'THRESHOLD_COMPLETE') {
          return { next: 'PRACTICE' }
        }
        if (event.type === 'DEFER') {
          return { next: 'WORLD' }
        }
        if (event.type === 'SUSPEND') {
          return { next: 'SUSPENDED' }
        }
        break

      case 'PRACTICE':
        if (event.type === 'TARGET_REACHED') {
          return { next: 'COMPLETION' }
        }
        if (event.type === 'PRACTICE_EXIT_CONFIRMED') {
          return { next: 'WORLD' }
        }
        if (event.type === 'SUSPEND') {
          return { next: 'SUSPENDED' }
        }
        // PRACTICE_EXIT_REQUESTED and PRACTICE_EXIT_CANCELLED handled by UI component
        break

      case 'SUSPENDED':
        if (event.type === 'RESUME') {
          return { next: 'THRESHOLD', thresholdVariant: 'resume' }
        }
        break

      case 'COMPLETION':
        if (event.type === 'REFLECTION_SUBMITTED') {
          return { next: 'RETURN_RITUAL' }
        }
        break

      case 'RETURN_RITUAL':
        if (event.type === 'RETURN_HOME') {
          return { next: 'WORLD', thresholdVariant: 'default' }
        }
        break
    }

    // Invalid transition — silent no-op
    return { next: state }
  }

  /**
   * Set threshold variant from outside the machine (e.g., after checking if
   * today's session already happened).
   */
  setThresholdVariant(v: ThresholdVariant): void {
    this._thresholdVariant = v
  }
}

// Module-level singleton — survives React remounts within the same browser tab
export const ritualMachine = new RitualStateMachine()
