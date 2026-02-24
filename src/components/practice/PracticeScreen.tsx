'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useRitual } from '@/context/RitualContext'
import { useSankalpContext } from '@/context/SankalpContext'
import { useWakeLock } from '@/hooks/useWakeLock'
import { getOrCreateCounter, resetCounter } from '@/lib/practice/counter'
import { getOrCreateTimer, resetTimer } from '@/lib/practice/sessionTimer'
import { vibrateOnTap, vibrateOnUndo, vibrateOnCompletion } from '@/lib/practice/haptics'
import { getEffectiveDailyTarget } from '@/lib/sankalpa/sankalpLogic'
import { ExitModal } from './ExitModal'

// Session state stored at module level for cross-render persistence
let _sessionStart = 0
let _sessionEnd = 0

export function PracticeScreen() {
  const { dispatch, state } = useRitual()
  const { sankalp } = useSankalpContext()
  const [showExitModal, setShowExitModal] = useState(false)
  const [showUndo, setShowUndo] = useState(false)
  const [isSuspended, setIsSuspended] = useState(state === 'SUSPENDED')

  // Long-press state
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isLongPress = useRef(false)
  const pointerDown = useRef(false)

  // Wake lock while in practice
  useWakeLock(state === 'PRACTICE')

  // Track session start
  useEffect(() => {
    if (state === 'PRACTICE' && _sessionStart === 0) {
      _sessionStart = Date.now()
    }
    setIsSuspended(state === 'SUSPENDED')
  }, [state])

  // Initialize counter
  const target = sankalp ? getEffectiveDailyTarget(sankalp) : 108

  const handleComplete = useCallback(() => {
    _sessionEnd = Date.now()
    vibrateOnCompletion()
    // Write completed session data to sessionStorage so DoneScreen can read it
    const count = getOrCreateCounter(target, () => {}, () => {}).getCount()
    const elapsed = Math.floor((_sessionEnd - _sessionStart) / 1000)
    sessionStorage.setItem('sumeru_partial', JSON.stringify({
      count,
      elapsed,
      start: _sessionStart,
      exitState: 'COMPLETED',
    }))
    dispatch({ type: 'TARGET_REACHED' })
  }, [dispatch, target])

  const handleCountChange = useCallback((n: number) => {
    const el = document.getElementById('bead-count-display')
    if (el) el.textContent = String(n)
  }, [])

  const counter = getOrCreateCounter(target, handleComplete, handleCountChange)

  // Back button / gesture exit protection
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      e.preventDefault()
      if (state === 'PRACTICE') {
        setShowExitModal(true)
        // Push state back to prevent navigation
        history.pushState(null, '', window.location.href)
      }
    }
    history.pushState(null, '', window.location.href)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [state])

  function handlePointerDown(e: React.PointerEvent) {
    if (state !== 'PRACTICE') return
    e.preventDefault()
    pointerDown.current = true
    isLongPress.current = false

    longPressTimer.current = setTimeout(() => {
      isLongPress.current = true
      setShowUndo(true)
      vibrateOnUndo()
    }, 500)
  }

  function handlePointerUp(e: React.PointerEvent) {
    e.preventDefault()
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }

    if (!isLongPress.current && pointerDown.current && state === 'PRACTICE') {
      counter.tap()
      vibrateOnTap()
    }

    pointerDown.current = false
  }

  function handlePointerCancel() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
    pointerDown.current = false
  }

  function handleUndo() {
    counter.undoLast()
    setShowUndo(false)
  }

  function handleCancelUndo() {
    setShowUndo(false)
    isLongPress.current = false
  }

  function handleExitConfirm() {
    setShowExitModal(false)
    // Save partial session before exiting
    const count = counter.getCount()
    const elapsed = Math.floor((Date.now() - _sessionStart) / 1000)
    // Store in sessionStorage for DoneScreen to optionally pick up
    sessionStorage.setItem('sumeru_partial', JSON.stringify({
      count,
      elapsed,
      start: _sessionStart,
      exitState: 'DEFERRED',
    }))
    resetCounter()
    resetTimer()
    _sessionStart = 0
    dispatch({ type: 'PRACTICE_EXIT_CONFIRMED' })
  }

  function handleExitCancel() {
    setShowExitModal(false)
  }

  return (
    <>
      {/* Full-screen tap zone */}
      <div
        className="fixed inset-0 bg-void tap-zone select-none"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Suspended overlay */}
        {isSuspended && (
          <div className="absolute inset-0 bg-void/95 flex items-center justify-center z-10">
            <p className="font-inter text-xs text-stone tracking-widest uppercase animate-pulse-soft">
              Paused
            </p>
          </div>
        )}

        {/* Count display — updated via DOM, NOT React state */}
        <div className="flex flex-col items-center justify-center h-full gap-4 pointer-events-none">
          <p className="font-spectral text-stone text-sm tracking-widest uppercase">
            {sankalp?.ritualName ?? ''}
          </p>
          <div className="flex items-baseline gap-3">
            <span
              id="bead-count-display"
              className="font-spectral text-8xl text-bone tabular-nums"
              style={{ minWidth: '2.5ch', textAlign: 'right' }}
            >
              {counter.getCount()}
            </span>
            <span className="font-spectral text-3xl text-stone">
              / {target}
            </span>
          </div>
        </div>

        {/* Exit button — top-right, small */}
        <button
          className="absolute top-6 right-6 font-inter text-xs text-stone-dark hover:text-stone transition-colors tracking-wider z-20"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation()
            setShowExitModal(true)
          }}
        >
          ✕
        </button>
      </div>

      {/* Undo confirmation */}
      {showUndo && (
        <div className="fixed inset-0 z-40 flex items-end justify-center pb-16 pointer-events-none">
          <div className="pointer-events-auto flex flex-col items-center gap-4 animate-fade-in">
            <p className="font-inter text-xs text-stone tracking-widest">Undo last bead?</p>
            <div className="flex gap-6">
              <button
                className="font-inter text-sm text-bone tracking-wider hover:text-gold transition-colors"
                onClick={handleUndo}
              >
                Undo
              </button>
              <button
                className="font-inter text-sm text-stone tracking-wider hover:text-bone transition-colors"
                onClick={handleCancelUndo}
              >
                Keep
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit modal */}
      <ExitModal
        open={showExitModal}
        onContinue={handleExitCancel}
        onPause={handleExitConfirm}
      />
    </>
  )
}

// Export session start for DoneScreen
export function getPracticeSessionStart(): number {
  return _sessionStart
}

export function clearPracticeSession(): void {
  _sessionStart = 0
  _sessionEnd = 0
  resetCounter()
  resetTimer()
}
