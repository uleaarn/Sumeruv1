/**
 * Tracks elapsed seconds for a practice session.
 * Uses Date.now() for accuracy — not affected by JS timer drift.
 */
export class SessionTimer {
  private startTime: number | null = null
  private accumulatedMs = 0
  private _running = false

  start(): void {
    if (!this._running) {
      this.startTime = Date.now()
      this._running = true
    }
  }

  pause(): void {
    if (this._running && this.startTime != null) {
      this.accumulatedMs += Date.now() - this.startTime
      this.startTime = null
      this._running = false
    }
  }

  resume(): void {
    this.start()
  }

  getElapsedSeconds(): number {
    const current = this._running && this.startTime != null
      ? this.accumulatedMs + (Date.now() - this.startTime)
      : this.accumulatedMs
    return Math.floor(current / 1000)
  }

  isRunning(): boolean {
    return this._running
  }

  reset(): void {
    this.startTime = null
    this.accumulatedMs = 0
    this._running = false
  }
}

// Module-level singleton — survives React remounts
let _timer: SessionTimer | null = null

export function getOrCreateTimer(): SessionTimer {
  if (!_timer) {
    _timer = new SessionTimer()
  }
  return _timer
}

export function resetTimer(): void {
  _timer = null
}
