export type SessionExitState =
  | 'COMPLETED'
  | 'DEFERRED'
  | 'SUSPENDED_EXIT'
  | 'FORCE_EXIT'
  | 'MANUAL_ENTRY'

export type CorrectionReason =
  | 'INTERRUPTED'
  | 'ACCIDENTAL_INPUT'
  | 'FORGOT_TO_RECORD'
  | 'DEVICE_UNAVAILABLE'

export interface SessionRecord {
  id: string
  sankalpId: string
  timestampStart: number
  timestampEnd: number
  mantraName: string
  target: number
  completedCount: number
  durationSec: number
  exitState: SessionExitState
  reflectionWord?: string
  isCorrected: boolean
  correctedBySessionId?: string
  localDate: string
}

export interface CorrectionRecord {
  id: string
  originalSessionId: string
  correctedSessionId: string
  reason: CorrectionReason
  correctedAt: number
  correctedCount?: number
  note?: string
}

export type DotState = 'full' | 'partial' | 'empty' | 'future' | 'pre_vow' | 'corrected'

export interface DotData {
  date: string
  state: DotState
  completedCount: number
  target: number
  sessions: SessionRecord[]
}
