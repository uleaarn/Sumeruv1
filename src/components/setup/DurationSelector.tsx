'use client'

import { DURATION_OPTIONS, DurationOption } from '@/lib/utils/constants'
import { cn } from '@/lib/utils/cn'

interface DurationSelectorProps {
  selected: DurationOption
  onChange: (d: DurationOption) => void
}

const DURATION_LABELS: Record<DurationOption, string> = {
  7: '7 days',
  21: '21 days',
  40: '40 days',
  90: '90 days',
}

export function DurationSelector({ selected, onChange }: DurationSelectorProps) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {DURATION_OPTIONS.map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onChange(d)}
          className={cn(
            'py-3 border text-center font-inter text-sm transition-colors duration-150',
            'focus:outline-none focus-visible:ring-1 focus-visible:ring-gold',
            selected === d
              ? 'border-gold text-gold bg-ash'
              : 'border-ash text-stone hover:border-stone hover:text-bone'
          )}
        >
          {DURATION_LABELS[d]}
        </button>
      ))}
    </div>
  )
}
