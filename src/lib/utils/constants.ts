export interface RitualCanonEntry {
  id: string
  name: string
  mantraText: string
  tradition: string
  intention: string
}

export const RITUAL_CANON: RitualCanonEntry[] = [
  {
    id: 'om',
    name: 'Om',
    mantraText: 'ॐ',
    tradition: 'Vedic',
    intention: 'Grounding',
  },
  {
    id: 'maha-mrityunjaya',
    name: 'Maha Mrityunjaya',
    mantraText: 'ॐ त्र्यम्बकं यजामहे',
    tradition: 'Shaiva',
    intention: 'Healing / Protection',
  },
  {
    id: 'gayatri',
    name: 'Gayatri',
    mantraText: 'ॐ भूर्भुवः स्वः',
    tradition: 'Vedic',
    intention: 'Clarity',
  },
  {
    id: 'om-namah-shivaya',
    name: 'Om Namah Shivaya',
    mantraText: 'ॐ नमः शिवाय',
    tradition: 'Shaiva',
    intention: 'Devotion',
  },
  {
    id: 'om-shanti',
    name: 'Om Shanti',
    mantraText: 'ॐ शान्तिः',
    tradition: 'Vedic',
    intention: 'Peace',
  },
]

export const DEFAULT_TARGET = 108
export const DURATION_OPTIONS = [7, 21, 40, 90] as const
export type DurationOption = typeof DURATION_OPTIONS[number]

export const CORRECTION_WINDOW_HOURS = 24
export const GAP_CONSECUTIVE_THRESHOLD = 3
export const GAP_WINDOW_THRESHOLD = 4
export const GAP_WINDOW_DAYS = 7

export const CORRECTION_REASONS = [
  { value: 'INTERRUPTED', label: 'Interrupted' },
  { value: 'ACCIDENTAL_INPUT', label: 'Accidental input' },
  { value: 'FORGOT_TO_RECORD', label: 'Forgot to record' },
  { value: 'DEVICE_UNAVAILABLE', label: 'Device unavailable' },
] as const
