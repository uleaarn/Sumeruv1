'use client'

import type { DotData, DotState } from '@/types/session'
import { cn } from '@/lib/utils/cn'
import { formatLocalDate } from '@/lib/utils/formatters'

interface DotGridProps {
  dots: DotData[]
}

function dotClassName(state: DotState): string {
  switch (state) {
    case 'full':      return 'dot-full'
    case 'partial':   return 'dot-partial'
    case 'empty':     return 'dot-empty'
    case 'corrected': return 'dot-corrected'
    case 'future':    return 'dot-future'
    case 'pre_vow':   return 'dot-pre-vow'
  }
}

function dotTitle(dot: DotData): string {
  const date = formatLocalDate(dot.date, false)
  switch (dot.state) {
    case 'full':      return `${date} — ${dot.completedCount} / ${dot.target}`
    case 'partial':   return `${date} — ${dot.completedCount} / ${dot.target} (partial)`
    case 'corrected': return `${date} — corrected`
    case 'empty':     return `${date} — no practice`
    case 'future':    return `${date}`
    case 'pre_vow':   return `${date}`
  }
}

export function DotGrid({ dots }: DotGridProps) {
  return (
    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}
      role="list"
      aria-label="Practice continuity"
    >
      {dots.map((dot) => (
        <div
          key={dot.date}
          className="flex flex-col items-center gap-1"
          role="listitem"
        >
          <div
            className={cn(
              'w-full aspect-square max-w-[36px]',
              dotClassName(dot.state),
              dot.state === 'future' || dot.state === 'pre_vow' ? 'opacity-0' : ''
            )}
            title={dotTitle(dot)}
            aria-label={dotTitle(dot)}
          />
          <span className="font-inter text-[10px] text-stone-dark">
            {dot.date.slice(-2)}
          </span>
        </div>
      ))}
    </div>
  )
}
