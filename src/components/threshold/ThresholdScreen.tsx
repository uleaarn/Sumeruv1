'use client'

import { useEffect, useRef, useState } from 'react'
import { useRitual } from '@/context/RitualContext'
import { useSankalpContext } from '@/context/SankalpContext'
import { useWakeLock } from '@/hooks/useWakeLock'
import { startThresholdTimer, getThresholdDuration } from '@/lib/practice/thresholdTimer'

const RADIUS = 45
const CIRCUMFERENCE = 2 * Math.PI * RADIUS // ≈ 283

export function ThresholdScreen() {
  const { thresholdVariant, dispatch, state } = useRitual()
  const { sankalp } = useSankalpContext()
  const [progress, setProgress] = useState(0)
  const [deferred, setDeferred] = useState(false)
  const cancelRef = useRef<(() => void) | null>(null)

  // Acquire wake lock from the start of threshold
  useWakeLock(true)

  useEffect(() => {
    if (state !== 'THRESHOLD') return

    const duration = getThresholdDuration(thresholdVariant)

    cancelRef.current = startThresholdTimer({
      duration,
      onProgress: setProgress,
      onComplete: () => dispatch({ type: 'THRESHOLD_COMPLETE' }),
    })

    return () => {
      cancelRef.current?.()
    }
  }, [state, thresholdVariant, dispatch])

  function handleDefer() {
    cancelRef.current?.()
    setDeferred(true)
    setTimeout(() => dispatch({ type: 'DEFER' }), 800)
  }

  const strokeDashoffset = CIRCUMFERENCE * (1 - progress)

  if (deferred) {
    return (
      <div className="fixed inset-0 bg-void flex items-center justify-center">
        <p className="font-inter text-sm text-stone tracking-widest animate-fade-in">
          Practice deferred.
        </p>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-void flex flex-col items-center justify-center gap-12">
      {/* Settling ring */}
      <div className="relative">
        <svg
          width="120"
          height="120"
          viewBox="0 0 100 100"
          className="-rotate-90"
          aria-hidden="true"
        >
          {/* Track */}
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="#2a2825"
            strokeWidth="1.5"
          />
          {/* Progress arc */}
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="#c9a84c"
            strokeWidth="1.5"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.05s linear' }}
          />
        </svg>

        {/* Mantra name in center */}
        {sankalp && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-spectral text-xs text-stone text-center px-2 leading-tight">
              {sankalp.ritualName}
            </span>
          </div>
        )}
      </div>

      {/* Settling text */}
      <p className="font-inter text-xs text-stone tracking-widest uppercase animate-pulse-soft">
        Settling
      </p>

      {/* Defer button */}
      <button
        onClick={handleDefer}
        className="font-inter text-xs text-stone-dark hover:text-stone transition-colors tracking-wider"
      >
        Defer
      </button>
    </div>
  )
}
