'use client'

import { useMemo } from 'react'
import { dailySeededNumber, toLocalDateString } from '@/lib/utils/dateUtils'

export function EphemeralAggregateLine() {
  const count = useMemo(() => dailySeededNumber(47, 312), [])

  return (
    <p
      className="font-inter text-xs text-stone-dark text-center tracking-wider select-none pointer-events-none"
      aria-hidden="true"
    >
      {count.toLocaleString()} practitioners observed stillness today.
    </p>
  )
}
