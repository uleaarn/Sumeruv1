import type { ThresholdVariant } from '@/types/ritual'

export function getThresholdDuration(variant: ThresholdVariant): number {
  switch (variant) {
    case 'first_of_day': return 5000
    case 'resume': return 2000
    default: return 3000
  }
}

export type ThresholdTimerOptions = {
  duration: number
  onProgress: (progress: number) => void  // 0..1
  onComplete: () => void
}

/**
 * rAF-based countdown timer for the threshold screen.
 * Returns a cancel function.
 */
export function startThresholdTimer(opts: ThresholdTimerOptions): () => void {
  const { duration, onProgress, onComplete } = opts
  const startTime = performance.now()
  let rafId: number
  let cancelled = false

  function tick(now: number) {
    if (cancelled) return
    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    onProgress(progress)
    if (progress >= 1) {
      onComplete()
    } else {
      rafId = requestAnimationFrame(tick)
    }
  }

  rafId = requestAnimationFrame(tick)

  return () => {
    cancelled = true
    cancelAnimationFrame(rafId)
  }
}
