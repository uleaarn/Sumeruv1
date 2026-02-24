import type { IDBPDatabase } from 'idb'
import type { SumeruDB } from './schema'
import type { SessionRecord, SessionExitState } from '@/types/session'
import { toLocalDateString } from '@/lib/utils/dateUtils'

export async function createSession(
  db: IDBPDatabase<SumeruDB>,
  record: SessionRecord
): Promise<string> {
  await db.put('sessions', record)
  return record.id
}

export async function getSessionById(
  db: IDBPDatabase<SumeruDB>,
  id: string
): Promise<SessionRecord | undefined> {
  return db.get('sessions', id)
}

export async function getAllSessions(db: IDBPDatabase<SumeruDB>): Promise<SessionRecord[]> {
  return db.getAll('sessions')
}

export async function getSessionsBySankalpId(
  db: IDBPDatabase<SumeruDB>,
  sankalpId: string
): Promise<SessionRecord[]> {
  return db.getAllFromIndex('sessions', 'by-sankalpId', sankalpId)
}

export async function getSessionsByDateRange(
  db: IDBPDatabase<SumeruDB>,
  fromDate: string,
  toDate: string
): Promise<SessionRecord[]> {
  const all = await db.getAll('sessions')
  return all.filter((s) => s.localDate >= fromDate && s.localDate <= toDate)
}

export async function getSessionsForDate(
  db: IDBPDatabase<SumeruDB>,
  date: string
): Promise<SessionRecord[]> {
  return db.getAllFromIndex('sessions', 'by-localDate', date)
}

export async function getMostRecentSession(
  db: IDBPDatabase<SumeruDB>,
  sankalpId: string
): Promise<SessionRecord | undefined> {
  const sessions = await getSessionsBySankalpId(db, sankalpId)
  if (!sessions.length) return undefined
  return sessions.sort((a, b) => b.timestampStart - a.timestampStart)[0]
}

/**
 * Marks a session as corrected — immutably sets the isCorrected flag
 * and links to the correcting session. Original data is preserved.
 */
export async function markSessionCorrected(
  db: IDBPDatabase<SumeruDB>,
  originalId: string,
  correctedBySessionId: string
): Promise<void> {
  const original = await db.get('sessions', originalId)
  if (!original) throw new Error(`Session ${originalId} not found`)
  // Preserve all original data; only set correction flags
  await db.put('sessions', {
    ...original,
    isCorrected: true,
    correctedBySessionId,
  })
}

/**
 * Add a reflection word to a completed session (called from /done).
 */
export async function addReflection(
  db: IDBPDatabase<SumeruDB>,
  sessionId: string,
  word: string
): Promise<void> {
  const session = await db.get('sessions', sessionId)
  if (!session) throw new Error(`Session ${sessionId} not found`)
  await db.put('sessions', { ...session, reflectionWord: word })
}

/**
 * Get total bead count across all completed sessions for a sankalp.
 */
export async function getTotalBeads(
  db: IDBPDatabase<SumeruDB>,
  sankalpId?: string
): Promise<number> {
  const all = await db.getAll('sessions')
  return all
    .filter((s) => s.exitState === 'COMPLETED' && (!sankalpId || s.sankalpId === sankalpId))
    .reduce((sum, s) => sum + s.completedCount, 0)
}

/**
 * Build a "missed days" set — days between startDate and today where
 * the sankalp was active but no COMPLETED session exists.
 */
export async function getMissedDates(
  db: IDBPDatabase<SumeruDB>,
  sankalpId: string,
  startDate: string,
  today: string
): Promise<string[]> {
  const sessions = await getSessionsBySankalpId(db, sankalpId)
  const completedDates = new Set(
    sessions.filter((s) => s.exitState === 'COMPLETED').map((s) => s.localDate)
  )

  const missed: string[] = []
  const start = new Date(startDate)
  const end = new Date(today)

  const current = new Date(start)
  while (current <= end) {
    const dateStr = toLocalDateString(current.getTime())
    if (!completedDates.has(dateStr)) {
      missed.push(dateStr)
    }
    current.setDate(current.getDate() + 1)
  }

  return missed
}

/**
 * Replace all sessions — used during JSON import restore.
 */
export async function replaceAllSessions(
  db: IDBPDatabase<SumeruDB>,
  records: SessionRecord[]
): Promise<void> {
  const tx = db.transaction('sessions', 'readwrite')
  await tx.store.clear()
  for (const r of records) {
    await tx.store.put(r)
  }
  await tx.done
}

export type { SessionRecord, SessionExitState }
