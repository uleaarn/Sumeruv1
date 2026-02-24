export type SankalpStatus = 'ACTIVE' | 'FULFILLED' | 'ARCHIVED' | 'RELEASED'

export type RecalibrationAdjustmentType = 'REDUCE_TARGET' | 'EXTEND_DURATION'

export interface RecalibrationAdjustment {
  type: RecalibrationAdjustmentType
  newDailyTarget?: number
  newEndDate?: string
  reason: string
}

export interface RecalibrationEvent {
  id: string
  timestamp: number
  adjustment: RecalibrationAdjustment
  previousTarget: number
  previousEndDate: string
}

export interface SankalpRecord {
  id: string
  isActive: boolean
  status: SankalpStatus
  ritualId: string
  ritualName: string
  mantraText: string
  tradition: string
  intention: string
  dailyTarget: number
  durationDays: number
  startDate: string
  endDate: string
  recalibrations: RecalibrationEvent[]
  createdAt: number
  updatedAt: number
}
