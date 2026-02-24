'use client'

import { useEffect, useRef } from 'react'
import { createWakeLockController } from '@/lib/state-machine/visibilityHandler'

/**
 * Acquires a screen Wake Lock on mount and releases it on unmount.
 * Degrades gracefully if Wake Lock API is unavailable.
 */
export function useWakeLock(active = true) {
  const controllerRef = useRef(createWakeLockController())

  useEffect(() => {
    const controller = controllerRef.current
    if (active) {
      controller.acquire()
    }
    return () => {
      controller.release()
    }
  }, [active])
}
