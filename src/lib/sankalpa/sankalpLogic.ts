import type { SankalpRecord, SankalpStatus, RecalibrationAdjustment } from '@/types/sankalpa'
import { addDays, differenceInDays } from '@/lib/utils/dateUtils'

/**
 * Compute vow status based on today's date and the vow's end date.
 * Does not write to DB.
 */
export function computeVowStatus(sankalp: SankalpRecord, today: string): SankalpStatus {
  if (sankalp.status === 'RELEASED' || sankalp.status === 'ARCHIVED') {
    return sankalp.status
  }
  if (today > sankalp.endDate) return 'FULFILLED'
  return 'ACTIVE'
}

/**
 * Returns day N of M for a vow given today's date.
 */
export function getDayOfVow(
  sankalp: SankalpRecord,
  today: string
): { day: number; total: number } {
  const rawDay = differenceInDays(sankalp.startDate, today) + 1
  const day = Math.max(1, Math.min(rawDay, sankalp.durationDays))
  return { day, total: sankalp.durationDays }
}

/**
 * Compute effective daily target — accounts for recalibrations.
 * The most recent REDUCE_TARGET recalibration wins.
 */
export function getEffectiveDailyTarget(sankalp: SankalpRecord): number {
  const reductions = sankalp.recalibrations
    .filter((r) => r.adjustment.type === 'REDUCE_TARGET' && r.adjustment.newDailyTarget != null)
    .sort((a, b) => b.timestamp - a.timestamp)

  if (reductions.length > 0) {
    return reductions[0].adjustment.newDailyTarget!
  }
  return sankalp.dailyTarget
}

/**
 * Suggests two graceful recalibration options to offer the practitioner.
 */
export function suggestRecalibrations(
  sankalp: SankalpRecord,
  today: string
): RecalibrationAdjustment[] {
  const currentTarget = getEffectiveDailyTarget(sankalp)
  return [
    {
      type: 'REDUCE_TARGET',
      newDailyTarget: Math.max(Math.floor(currentTarget / 2), 27), // never below 27 (quarter mala)
      reason: 'Half the daily offering for the remainder of this vow',
    },
    {
      type: 'EXTEND_DURATION',
      newEndDate: addDays(sankalp.endDate, 7),
      reason: 'Seven additional days added to complete the vow',
    },
  ]
}
