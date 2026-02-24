import type { IDBPDatabase } from 'idb'
import type { SumeruDB } from './schema'
import type { SankalpRecord, SankalpStatus } from '@/types/sankalpa'
import { toLocalDateString } from '@/lib/utils/dateUtils'

export async function getActiveSankalp(db: IDBPDatabase<SumeruDB>): Promise<SankalpRecord | undefined> {
  const all = await db.getAllFromIndex('sankalpa', 'by-isActive', IDBKeyRange.only(1))
  return all[0]
}

export async function getAllSankalpa(db: IDBPDatabase<SumeruDB>): Promise<SankalpRecord[]> {
  return db.getAll('sankalpa')
}

export async function getSankalpById(
  db: IDBPDatabase<SumeruDB>,
  id: string
): Promise<SankalpRecord | undefined> {
  return db.get('sankalpa', id)
}

export async function createSankalp(
  db: IDBPDatabase<SumeruDB>,
  record: SankalpRecord
): Promise<string> {
  await db.put('sankalpa', record)
  return record.id
}

export async function updateSankalp(
  db: IDBPDatabase<SumeruDB>,
  id: string,
  updates: Partial<SankalpRecord>
): Promise<void> {
  const existing = await db.get('sankalpa', id)
  if (!existing) throw new Error(`Sankalp ${id} not found`)
  await db.put('sankalpa', { ...existing, ...updates, updatedAt: Date.now() })
}

export async function setSankalpStatus(
  db: IDBPDatabase<SumeruDB>,
  id: string,
  status: SankalpStatus
): Promise<void> {
  const isActive = status === 'ACTIVE'
  await updateSankalp(db, id, { status, isActive })
}

export async function releaseActiveSankalp(db: IDBPDatabase<SumeruDB>): Promise<void> {
  const active = await getActiveSankalp(db)
  if (active) {
    await updateSankalp(db, active.id, {
      status: 'RELEASED',
      isActive: false,
      updatedAt: Date.now(),
    })
  }
}

/**
 * Check if a session has already been completed today for the active sankalp.
 * Used to set threshold variant.
 */
export async function hasSessionToday(
  db: IDBPDatabase<SumeruDB>,
  sankalpId: string
): Promise<boolean> {
  const today = toLocalDateString()
  const sessions = await db.getAllFromIndex('sessions', 'by-localDate', today)
  return sessions.some(
    (s) => s.sankalpId === sankalpId && s.exitState === 'COMPLETED'
  )
}
