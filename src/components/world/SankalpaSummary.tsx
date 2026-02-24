'use client'

import type { SankalpRecord } from '@/types/sankalpa'
import { Label, MantraText, Body } from '@/components/ui/Typography'
import { getDayOfVow, getEffectiveDailyTarget } from '@/lib/sankalpa/sankalpLogic'
import { toLocalDateString } from '@/lib/utils/dateUtils'
import { formatDayOf } from '@/lib/utils/formatters'

interface SankalpaSummaryProps {
  sankalp: SankalpRecord
}

export function SankalpaSummary({ sankalp }: SankalpaSummaryProps) {
  const today = toLocalDateString()
  const { day, total } = getDayOfVow(sankalp, today)
  const target = getEffectiveDailyTarget(sankalp)

  return (
    <div className="space-y-4">
      <Label>{sankalp.intention || sankalp.tradition || 'Vow'}</Label>
      <MantraText className="text-4xl">{sankalp.mantraText || sankalp.ritualName}</MantraText>
      {sankalp.mantraText && (
        <p className="font-inter text-base text-stone">{sankalp.ritualName}</p>
      )}
      <div className="flex items-center gap-4 pt-2">
        <span className="font-inter text-sm text-stone">{formatDayOf(day, total)}</span>
        <span className="text-stone-dark">·</span>
        <span className="font-inter text-sm text-stone">{target} offerings daily</span>
      </div>
    </div>
  )
}
