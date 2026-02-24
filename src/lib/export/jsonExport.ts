import type { IDBPDatabase } from 'idb'
import type { SumeruDB } from '@/lib/db/schema'
import type { BackupPayload } from '@/types/export'

export async function buildBackupPayload(db: IDBPDatabase<SumeruDB>): Promise<BackupPayload> {
  const [sankalpa, sessions, corrections] = await Promise.all([
    db.getAll('sankalpa'),
    db.getAll('sessions'),
    db.getAll('corrections'),
  ])

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    sankalpa,
    sessions,
    corrections,
  }
}

export function downloadJSON(payload: BackupPayload): void {
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sumeru-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}
