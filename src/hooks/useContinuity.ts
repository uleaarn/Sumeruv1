'use client'

import { useEffect, useState, useCallback } from 'react'
import { useDB } from '@/context/DBContext'
import { getSessionsByDateRange } from '@/lib/db/sessionStore'
import { getCorrectionForSession } from '@/lib/db/correctionStore'
import type { DotData, DotState, SessionRecord } from '@/types/session'
import type { SankalpRecord } from '@/types/sankalpa'
import { lastNDays, toLocalDateString } from '@/lib/utils/dateUtils'
import { getEffectiveDailyTarget } from '@/lib/sankalpa/sankalpLogic'

export function useContinuity(sankalp: SankalpRecord | null, windowDays: 14 | 28 = 14) {
  const db = useDB()
  const [dots, setDots] = useState<DotData[]>([])
  const [loading, setLoading] = useState(true)

  const build = useCallback(async () => {
    if (!sankalp) {
      setDots([])
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const today = toLocalDateString()
      const days = lastNDays(windowDays, today)
      const fromDate = days[0]
      const toDate = days[days.length - 1]

      const sessions = await getSessionsByDateRange(db, fromDate, toDate)

      const sessionsByDate = new Map<string, SessionRecord[]>()
      for (const s of sessions) {
        if (s.sankalpId !== sankalp.id) continue
        const arr = sessionsByDate.get(s.localDate) ?? []
        arr.push(s)
        sessionsByDate.set(s.localDate, arr)
      }

      const target = getEffectiveDailyTarget(sankalp)

      const dotData: DotData[] = await Promise.all(
        days.map(async (date) => {
          const daySessions = sessionsByDate.get(date) ?? []

          if (date > today) {
            return { date, state: 'future' as DotState, completedCount: 0, target, sessions: [] }
          }

          if (date < sankalp.startDate) {
            return { date, state: 'pre_vow' as DotState, completedCount: 0, target, sessions: [] }
          }

          const completed = daySessions
            .filter((s) => !s.isCorrected && s.exitState === 'COMPLETED')
            .reduce((sum, s) => sum + s.completedCount, 0)

          const hasCorrected = daySessions.some((s) => s.isCorrected)

          let state: DotState
          if (hasCorrected) {
            state = 'corrected'
          } else if (completed >= target) {
            state = 'full'
          } else if (completed > 0) {
            state = 'partial'
          } else {
            state = 'empty'
          }

          return {
            date,
            state,
            completedCount: completed,
            target,
            sessions: daySessions,
          }
        })
      )

      setDots(dotData)
    } finally {
      setLoading(false)
    }
  }, [db, sankalp, windowDays])

  useEffect(() => {
    build()
  }, [build])

  return { dots, loading, refresh: build }
}
