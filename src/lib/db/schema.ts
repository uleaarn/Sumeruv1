import type { DBSchema } from 'idb'
import type { SankalpRecord } from '@/types/sankalpa'
import type { SessionRecord, CorrectionRecord } from '@/types/session'

export type { SankalpRecord, SessionRecord, CorrectionRecord }

export interface SumeruDB extends DBSchema {
  sankalpa: {
    key: string
    value: SankalpRecord
    indexes: {
      'by-isActive': IDBValidKey
      'by-status': string
      'by-startDate': string
    }
  }
  sessions: {
    key: string
    value: SessionRecord
    indexes: {
      'by-sankalpId': string
      'by-localDate': string
      'by-timestampStart': number
      'by-isCorrected': IDBValidKey
    }
  }
  corrections: {
    key: string
    value: CorrectionRecord
    indexes: {
      'by-originalSessionId': string
      'by-correctedAt': number
    }
  }
}
