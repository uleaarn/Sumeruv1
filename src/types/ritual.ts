export type RitualState =
  | 'WORLD'
  | 'THRESHOLD'
  | 'PRACTICE'
  | 'SUSPENDED'
  | 'COMPLETION'
  | 'RETURN_RITUAL'

export type ThresholdVariant = 'first_of_day' | 'default' | 'resume'

export type RitualEvent =
  | { type: 'START_PRACTICE' }
  | { type: 'THRESHOLD_COMPLETE' }
  | { type: 'DEFER' }
  | { type: 'TARGET_REACHED' }
  | { type: 'PRACTICE_EXIT_REQUESTED' }
  | { type: 'PRACTICE_EXIT_CONFIRMED' }
  | { type: 'PRACTICE_EXIT_CANCELLED' }
  | { type: 'SUSPEND' }
  | { type: 'RESUME' }
  | { type: 'REFLECTION_SUBMITTED'; word?: string }
  | { type: 'RETURN_HOME' }
  | { type: 'RECALIBRATE'; adjustment: import('./sankalpa').RecalibrationAdjustment }

export interface RitualContextValue {
  state: RitualState
  thresholdVariant: ThresholdVariant
  dispatch: (event: RitualEvent) => void
}

export const STATE_ROUTES: Record<RitualState, string> = {
  WORLD: '/',
  THRESHOLD: '/threshold',
  PRACTICE: '/practice',
  SUSPENDED: '/practice',
  COMPLETION: '/done',
  RETURN_RITUAL: '/',
}
