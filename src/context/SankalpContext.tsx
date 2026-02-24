'use client'

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react'
import { useDB } from './DBContext'
import { getActiveSankalp, hasSessionToday } from '@/lib/db/sankalpStore'
import { ritualMachine } from '@/lib/state-machine/ritualStateMachine'
import type { SankalpRecord } from '@/types/sankalpa'
import { toLocalDateString } from '@/lib/utils/dateUtils'
import { computeVowStatus } from '@/lib/sankalpa/sankalpLogic'
import { setSankalpStatus } from '@/lib/db/sankalpStore'

interface SankalpContextValue {
  sankalp: SankalpRecord | null
  loading: boolean
  refresh: () => Promise<void>
}

const SankalpContext = createContext<SankalpContextValue | null>(null)

export function SankalpProvider({ children }: { children: ReactNode }) {
  const db = useDB()
  const [sankalp, setSankalp] = useState<SankalpRecord | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const active = await getActiveSankalp(db)

      if (active) {
        // Auto-update status if vow has naturally fulfilled (duration elapsed)
        const today = toLocalDateString()
        const computedStatus = computeVowStatus(active, today)
        if (computedStatus !== active.status && computedStatus === 'FULFILLED') {
          await setSankalpStatus(db, active.id, 'FULFILLED')
          setSankalp({ ...active, status: 'FULFILLED', isActive: false })
          return
        }

        // Set threshold variant based on whether practice happened today
        const practicedToday = await hasSessionToday(db, active.id)
        ritualMachine.setThresholdVariant(practicedToday ? 'default' : 'first_of_day')

        setSankalp(active)
      } else {
        setSankalp(null)
      }
    } finally {
      setLoading(false)
    }
  }, [db])

  useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <SankalpContext.Provider value={{ sankalp, loading, refresh }}>
      {children}
    </SankalpContext.Provider>
  )
}

export function useSankalpContext(): SankalpContextValue {
  const ctx = useContext(SankalpContext)
  if (!ctx) throw new Error('useSankalpContext must be used within SankalpProvider')
  return ctx
}
