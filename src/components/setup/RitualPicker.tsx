'use client'

import { RITUAL_CANON, RitualCanonEntry } from '@/lib/utils/constants'
import { cn } from '@/lib/utils/cn'

interface RitualPickerProps {
  selectedId: string
  onChange: (entry: RitualCanonEntry) => void
}

export function RitualPicker({ selectedId, onChange }: RitualPickerProps) {
  return (
    <div className="space-y-3">
      {RITUAL_CANON.map((entry) => (
        <button
          key={entry.id}
          type="button"
          onClick={() => onChange(entry)}
          className={cn(
            'w-full text-left px-5 py-4 border transition-colors duration-150',
            'focus:outline-none focus-visible:ring-1 focus-visible:ring-gold',
            selectedId === entry.id
              ? 'border-gold bg-ash'
              : 'border-ash hover:border-stone'
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-inter text-sm text-bone tracking-wide">{entry.name}</p>
              <p className="font-spectral text-lg text-stone-light mt-1">{entry.mantraText}</p>
            </div>
            <span className="font-inter text-xs text-stone uppercase tracking-widest shrink-0 pt-0.5">
              {entry.intention}
            </span>
          </div>
        </button>
      ))}

      {/* Custom option */}
      <button
        type="button"
        onClick={() => onChange({ id: 'custom', name: '', mantraText: '', tradition: '', intention: '' })}
        className={cn(
          'w-full text-left px-5 py-4 border transition-colors duration-150',
          'focus:outline-none focus-visible:ring-1 focus-visible:ring-gold',
          selectedId === 'custom'
            ? 'border-gold bg-ash'
            : 'border-ash hover:border-stone'
        )}
      >
        <p className="font-inter text-sm text-stone tracking-wide">Custom mantra</p>
      </button>
    </div>
  )
}
