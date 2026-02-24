'use client'

import { useEffect, useState } from 'react'
import { useDB } from '@/context/DBContext'
import { getSessionsBySankalpId } from '@/lib/db/sessionStore'
import { shouldOfferRecalibration } from '@/lib/sankalpa/gapDetector'
import type { SankalpRecord } from '@/types/sankalpa'
import { toLocalDateString } from '@/lib/utils/dateUtils'

export function useGapDetector(sankalp: SankalpRecord | null) {
  const db = useDB()
  const [offerRecalibration, setOfferRecalibration] = useState(false)

  useEffect(() => {
    if (!sankalp) {
      setOfferRecalibration(false)
      return
    }

    let cancelled = false

    getSessionsBySankalpId(db, sankalp.id).then((sessions) => {
      if (cancelled) return
      const today = toLocalDateString()
      const offer = shouldOfferRecalibration(sessions, sankalp, today)
      setOfferRecalibration(offer)
    })

    return () => {
      cancelled = true
    }
  }, [db, sankalp])

  return { offerRecalibration }
}
