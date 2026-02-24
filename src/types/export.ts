import type { SankalpRecord } from './sankalpa'
import type { SessionRecord, CorrectionRecord } from './session'

export interface BackupPayload {
  version: 1
  exportedAt: string
  sankalpa: SankalpRecord[]
  sessions: SessionRecord[]
  corrections: CorrectionRecord[]
}

export interface CSVRow {
  date: string
  mantra: string
  target: number
  completed: number
  duration_sec: number
  exit_state: string
  reflection: string
}
