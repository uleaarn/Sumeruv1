import type { BackupPayload } from '@/types/export'
import type { IDBPDatabase } from 'idb'
import type { SumeruDB } from '@/lib/db/schema'

export type ValidationResult =
  | { ok: true; payload: BackupPayload }
  | { ok: false; error: string }

export function validateBackupPayload(raw: unknown): ValidationResult {
  if (typeof raw !== 'object' || raw === null) {
    return { ok: false, error: 'Invalid JSON structure.' }
  }

  const obj = raw as Record<string, unknown>

  if (obj.version !== 1) {
    return { ok: false, error: `Unsupported backup version: ${obj.version}` }
  }

  if (!Array.isArray(obj.sankalpa)) {
    return { ok: false, error: 'Missing sankalpa array.' }
  }

  if (!Array.isArray(obj.sessions)) {
    return { ok: false, error: 'Missing sessions array.' }
  }

  if (!Array.isArray(obj.corrections)) {
    return { ok: false, error: 'Missing corrections array.' }
  }

  // Check referential integrity
  const sankalpIds = new Set((obj.sankalpa as { id?: unknown }[]).map((s) => s.id))
  for (const session of obj.sessions as { id?: unknown; sankalpId?: unknown }[]) {
    if (!session.id) return { ok: false, error: 'Session missing id field.' }
    if (!session.sankalpId) return { ok: false, error: 'Session missing sankalpId field.' }
    if (!sankalpIds.has(session.sankalpId)) {
      return { ok: false, error: `Session references unknown sankalpId: ${session.sankalpId}` }
    }
  }

  const sessionIds = new Set((obj.sessions as { id?: unknown }[]).map((s) => s.id))
  for (const corr of obj.corrections as { id?: unknown; originalSessionId?: unknown }[]) {
    if (!corr.id) return { ok: false, error: 'Correction missing id field.' }
    if (!corr.originalSessionId) return { ok: false, error: 'Correction missing originalSessionId field.' }
    if (!sessionIds.has(corr.originalSessionId)) {
      return { ok: false, error: `Correction references unknown session: ${corr.originalSessionId}` }
    }
  }

  return { ok: true, payload: obj as unknown as BackupPayload }
}

export async function restoreBackup(
  db: IDBPDatabase<SumeruDB>,
  payload: BackupPayload
): Promise<void> {
  // Clear all stores and restore atomically (as close as possible without multi-store transactions in idb)
  const sankalpTx = db.transaction('sankalpa', 'readwrite')
  await sankalpTx.store.clear()
  for (const r of payload.sankalpa) {
    await sankalpTx.store.put(r)
  }
  await sankalpTx.done

  const sessionTx = db.transaction('sessions', 'readwrite')
  await sessionTx.store.clear()
  for (const r of payload.sessions) {
    await sessionTx.store.put(r)
  }
  await sessionTx.done

  const corrTx = db.transaction('corrections', 'readwrite')
  await corrTx.store.clear()
  for (const r of payload.corrections) {
    await corrTx.store.put(r)
  }
  await corrTx.done
}
