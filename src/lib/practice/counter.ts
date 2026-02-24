/**
 * Zero-re-render practice counter.
 *
 * Lives as a module-level singleton so tap count survives React remounts
 * (e.g., during SUSPENDED → THRESHOLD → PRACTICE transitions within the same tab).
 *
 * Count display is updated directly via DOM ref — bypasses React reconciler entirely.
 * Only TARGET_REACHED triggers a React state change.
 */
export class PracticeCounter {
  private count = 0
  private target: number
  private onComplete: () => void
  private onCountChange: (n: number) => void

  constructor(
    target: number,
    onComplete: () => void,
    onCountChange: (n: number) => void
  ) {
    this.target = target
    this.onComplete = onComplete
    this.onCountChange = onCountChange
  }

  tap(): void {
    if (this.count >= this.target) return
    this.count++
    this.onCountChange(this.count)
    if (this.count === this.target) {
      this.onComplete()
    }
  }

  undoLast(): boolean {
    if (this.count > 0) {
      this.count--
      this.onCountChange(this.count)
      return true
    }
    return false
  }

  getCount(): number {
    return this.count
  }

  getTarget(): number {
    return this.target
  }

  reset(newTarget?: number): void {
    this.count = 0
    if (newTarget != null) this.target = newTarget
    this.onCountChange(0)
  }

  setCallbacks(onComplete: () => void, onCountChange: (n: number) => void): void {
    this.onComplete = onComplete
    this.onCountChange = onCountChange
  }
}

// Module-level singleton — initialized by PracticeScreen on mount
let _counter: PracticeCounter | null = null

export function getOrCreateCounter(
  target: number,
  onComplete: () => void,
  onCountChange: (n: number) => void
): PracticeCounter {
  if (!_counter) {
    _counter = new PracticeCounter(target, onComplete, onCountChange)
  } else {
    // Re-attach callbacks (they may have new closures after React remount)
    _counter.setCallbacks(onComplete, onCountChange)
  }
  return _counter
}

export function resetCounter(): void {
  _counter = null
}
