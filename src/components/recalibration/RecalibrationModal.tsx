'use client'

import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { SacredHeading, Body, Label, SacredDivider } from '@/components/ui/Typography'
import { suggestRecalibrations } from '@/lib/sankalpa/sankalpLogic'
import type { SankalpRecord, RecalibrationAdjustment } from '@/types/sankalpa'
import { toLocalDateString } from '@/lib/utils/dateUtils'

interface RecalibrationModalProps {
  open: boolean
  sankalp: SankalpRecord
  onApply: (adjustment: RecalibrationAdjustment) => Promise<void>
  onDismiss: () => void
}

export function RecalibrationModal({
  open,
  sankalp,
  onApply,
  onDismiss,
}: RecalibrationModalProps) {
  const today = toLocalDateString()
  const options = suggestRecalibrations(sankalp, today)

  return (
    <Modal open={open}>
      <div className="space-y-6">
        <div className="space-y-2">
          <Label>Graceful adjustment</Label>
          <SacredHeading>The practice continues.</SacredHeading>
        </div>
        <Body>
          Some days were missed. You may adjust the vow, or continue as set.
        </Body>

        <SacredDivider />

        <div className="space-y-3">
          {options.map((opt) => (
            <button
              key={opt.type}
              onClick={() => onApply(opt)}
              className="w-full text-left px-5 py-4 border border-ash hover:border-stone transition-colors"
            >
              <p className="font-inter text-sm text-bone">{opt.reason}</p>
              {opt.type === 'REDUCE_TARGET' && opt.newDailyTarget && (
                <p className="font-inter text-xs text-stone mt-1">
                  New daily offering: {opt.newDailyTarget}
                </p>
              )}
              {opt.type === 'EXTEND_DURATION' && opt.newEndDate && (
                <p className="font-inter text-xs text-stone mt-1">
                  Extended until: {opt.newEndDate}
                </p>
              )}
            </button>
          ))}
        </div>

        <Button variant="ghost" fullWidth onClick={onDismiss}>
          Continue as vowed
        </Button>
      </div>
    </Modal>
  )
}
