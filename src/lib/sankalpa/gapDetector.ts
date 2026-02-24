import type { SessionRecord } from '@/types/session'
import type { SankalpRecord } from '@/types/sankalpa'
import { addDays, differenceInDays, toLocalDateString } from '@/lib/utils/dateUtils'
import { GAP_CONSECUTIVE_THRESHOLD, GAP_WINDOW_THRESHOLD, GAP_WINDOW_DAYS } from '@/lib/utils/constants'

/**
 * Returns whether the practitioner should be offered a graceful recalibration.
 * Triggered by: 3 consecutive missed days OR 4+ missed days in last 7.
 */
export function shouldOfferRecalibration(
  sessions: SessionRecord[],
  sankalp: SankalpRecord,
  today: string
): boolean {
  // Only relevant for ACTIVE vows
  if (sankalp.status !== 'ACTIVE') return false
  // Not enough days elapsed to check
  if (differenceInDays(sankalp.startDate, today) < GAP_CONSECUTIVE_THRESHOLD) return false

  const completedDates = new Set(
    sessions
      .filter((s) => s.sankalpId === sankalp.id && s.exitState === 'COMPLETED')
      .map((s) => s.localDate)
  )

  return (
    hasConsecutiveMissedDays(completedDates, sankalp.startDate, today, GAP_CONSECUTIVE_THRESHOLD) ||
    countMissedDaysInWindow(completedDates, today, GAP_WINDOW_DAYS) >= GAP_WINDOW_THRESHOLD
  )
}

function hasConsecutiveMissedDays(
  completedDates: Set<string>,
  startDate: string,
  today: string,
  threshold: number
): boolean {
  // Walk backwards from yesterday
  let consecutive = 0
  let current = addDays(today, -1)

  while (current >= startDate) {
    if (!completedDates.has(current)) {
      consecutive++
      if (consecutive >= threshold) return true
    } else {
      consecutive = 0
    }
    current = addDays(current, -1)
  }

  return false
}

function countMissedDaysInWindow(
  completedDates: Set<string>,
  today: string,
  windowDays: number
): number {
  let missed = 0
  for (let i = 1; i <= windowDays; i++) {
    const date = addDays(today, -i)
    if (!completedDates.has(date)) missed++
  }
  return missed
}
