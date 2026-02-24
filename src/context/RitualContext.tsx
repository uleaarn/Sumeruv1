'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'
import { ritualMachine } from '@/lib/state-machine/ritualStateMachine'
import { attachVisibilityHandler } from '@/lib/state-machine/visibilityHandler'
import type { RitualState, ThresholdVariant, RitualEvent } from '@/types/ritual'
import { STATE_ROUTES } from '@/types/ritual'

interface RitualContextValue {
  state: RitualState
  thresholdVariant: ThresholdVariant
  dispatch: (event: RitualEvent) => void
}

const RitualContext = createContext<RitualContextValue | null>(null)

export function RitualProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [state, setState] = useState<RitualState>(ritualMachine.getState())
  const [thresholdVariant, setThresholdVariant] = useState<ThresholdVariant>(
    ritualMachine.getThresholdVariant()
  )
  const isFirstRender = useRef(true)

  useEffect(() => {
    const unsub = ritualMachine.subscribe((newState) => {
      setState(newState)
      setThresholdVariant(ritualMachine.getThresholdVariant())
    })
    const detachVisibility = attachVisibilityHandler(ritualMachine)
    return () => {
      unsub()
      detachVisibility()
    }
  }, [])

  // Drive navigation from state changes (skip first render to avoid double-navigation)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const targetRoute = STATE_ROUTES[state]
    router.push(targetRoute)
  }, [state, router])

  const dispatch = useCallback((event: RitualEvent) => {
    ritualMachine.send(event)
  }, [])

  return (
    <RitualContext.Provider value={{ state, thresholdVariant, dispatch }}>
      {children}
    </RitualContext.Provider>
  )
}

export function useRitual(): RitualContextValue {
  const ctx = useContext(RitualContext)
  if (!ctx) throw new Error('useRitual must be used within RitualProvider')
  return ctx
}
