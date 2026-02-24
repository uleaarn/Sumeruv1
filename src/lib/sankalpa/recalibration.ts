import type { SankalpRecord, RecalibrationEvent } from '@/types/sankalpa'
import type { RecalibrationAdjustment } from '@/types/sankalpa'
import type { IDBPDatabase } from 'idb'
import type { SumeruDB } from '@/lib/db/schema'
import { updateSankalp } from '@/lib/db/sankalpStore'
import { toLocalDateString } from '@/lib/utils/dateUtils'

/**
 * Apply a recalibration adjustment to the active sankalp.
 * Records the event in sankalp.recalibrations array.
 */
export async function applyRecalibration(
  db: IDBPDatabase<SumeruDB>,
  sankalp: SankalpRecord,
  adjustment: RecalibrationAdjustment
): Promise<void> {
  const event: RecalibrationEvent = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    adjustment,
    previousTarget: sankalp.dailyTarget,
    previousEndDate: sankalp.endDate,
  }

  const updates: Partial<SankalpRecord> = {
    recalibrations: [...sankalp.recalibrations, event],
  }

  if (adjustment.type === 'REDUCE_TARGET' && adjustment.newDailyTarget != null) {
    updates.dailyTarget = adjustment.newDailyTarget
  }

  if (adjustment.type === 'EXTEND_DURATION' && adjustment.newEndDate != null) {
    updates.endDate = adjustment.newEndDate
    // Also extend durationDays
    const start = new Date(sankalp.startDate).getTime()
    const end = new Date(adjustment.newEndDate).getTime()
    updates.durationDays = Math.round((end - start) / 86_400_000) + 1
  }

  await updateSankalp(db, sankalp.id, updates)
}
