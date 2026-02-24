'use client'

import { useState } from 'react'
import { DEFAULT_TARGET } from '@/lib/utils/constants'
import { cn } from '@/lib/utils/cn'

const PRESET_TARGETS = [27, 54, 108, 216]

interface TargetSelectorProps {
  value: number
  onChange: (n: number) => void
}

export function TargetSelector({ value, onChange }: TargetSelectorProps) {
  const [custom, setCustom] = useState(!PRESET_TARGETS.includes(value))

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        {PRESET_TARGETS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              onChange(t)
              setCustom(false)
            }}
            className={cn(
              'py-3 border text-center font-inter text-sm transition-colors duration-150',
              'focus:outline-none focus-visible:ring-1 focus-visible:ring-gold',
              !custom && value === t
                ? 'border-gold text-gold bg-ash'
                : 'border-ash text-stone hover:border-stone hover:text-bone'
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setCustom(true)}
        className={cn(
          'w-full py-3 border text-left px-4 font-inter text-sm transition-colors duration-150',
          'focus:outline-none focus-visible:ring-1 focus-visible:ring-gold',
          custom
            ? 'border-gold text-bone bg-ash'
            : 'border-ash text-stone hover:border-stone hover:text-bone'
        )}
      >
        Custom
      </button>

      {custom && (
        <input
          type="number"
          min={1}
          max={10000}
          value={value}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10)
            if (!isNaN(n) && n > 0) onChange(n)
          }}
          className={cn(
            'w-full bg-dim border border-stone text-bone',
            'px-4 py-3 font-inter text-sm',
            'focus:outline-none focus:border-gold',
            'placeholder:text-stone'
          )}
          placeholder="Enter count..."
          autoFocus
        />
      )}
    </div>
  )
}
