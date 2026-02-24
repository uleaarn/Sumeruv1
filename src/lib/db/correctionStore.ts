import type { IDBPDatabase } from 'idb'
import type { SumeruDB } from './schema'
import type { CorrectionRecord, CorrectionReason } from '@/types/session'

export async function createCorrection(
  db: IDBPDatabase<SumeruDB>,
  record: CorrectionRecord
): Promise<string> {
  await db.put('corrections', record)
  return record.id
}

export async function getAllCorrections(db: IDBPDatabase<SumeruDB>): Promise<CorrectionRecord[]> {
  return db.getAll('corrections')
}

export async function getCorrectionForSession(
  db: IDBPDatabase<SumeruDB>,
  originalSessionId: string
): Promise<CorrectionRecord | undefined> {
  const results = await db.getAllFromIndex(
    'corrections',
    'by-originalSessionId',
    originalSessionId
  )
  return results[0]
}

/**
 * Check if a session is still within the 24-hour correction window.
 */
export function isWithinCorrectionWindow(timestampEnd: number, windowHours = 24): boolean {
  return Date.now() - timestampEnd < windowHours * 3_600_000
}

/**
 * Replace all corrections — used during JSON import restore.
 */
export async function replaceAllCorrections(
  db: IDBPDatabase<SumeruDB>,
  records: CorrectionRecord[]
): Promise<void> {
  const tx = db.transaction('corrections', 'readwrite')
  await tx.store.clear()
  for (const r of records) {
    await tx.store.put(r)
  }
  await tx.done
}

export type { CorrectionRecord, CorrectionReason }
