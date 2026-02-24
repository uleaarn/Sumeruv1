'use client'

import { useEffect, useState, useCallback } from 'react'
import { useDB } from '@/context/DBContext'
import { getSessionsBySankalpId, getTotalBeads, getAllSessions } from '@/lib/db/sessionStore'
import type { SessionRecord } from '@/types/session'

export function useSessions(sankalpId?: string) {
  const db = useDB()
  const [sessions, setSessions] = useState<SessionRecord[]>([])
  const [totalBeads, setTotalBeads] = useState(0)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const records = sankalpId
        ? await getSessionsBySankalpId(db, sankalpId)
        : await getAllSessions(db)
      setSessions(records.sort((a, b) => b.timestampStart - a.timestampStart))
      const beads = await getTotalBeads(db, sankalpId)
      setTotalBeads(beads)
    } finally {
      setLoading(false)
    }
  }, [db, sankalpId])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { sessions, totalBeads, loading, refresh }
}
