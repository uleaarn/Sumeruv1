'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Label, Body, SacredDivider } from '@/components/ui/Typography'
import { Modal } from '@/components/ui/Modal'
import { useDB } from '@/context/DBContext'
import { useSankalpContext } from '@/context/SankalpContext'
import { createSession } from '@/lib/db/sessionStore'
import { createCorrection, isWithinCorrectionWindow } from '@/lib/db/correctionStore'
import { markSessionCorrected } from '@/lib/db/sessionStore'
import { getEffectiveDailyTarget } from '@/lib/sankalpa/sankalpLogic'
import { toLocalDateString } from '@/lib/utils/dateUtils'
import { CORRECTION_REASONS } from '@/lib/utils/constants'
import type { CorrectionReason } from '@/types/session'
import { cn } from '@/lib/utils/cn'

interface CorrectionPanelProps {
  recentSessionId?: string
  recentSessionEnd?: number
  onComplete: () => void
}

export function CorrectionPanel({
  recentSessionId,
  recentSessionEnd,
  onComplete,
}: CorrectionPanelProps) {
  const db = useDB()
  const { sankalp } = useSankalpContext()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'correct' | 'add'>('add')
  const [reason, setReason] = useState<CorrectionReason | ''>('')
  const [count, setCount] = useState('')
  const [date, setDate] = useState(toLocalDateString())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canCorrect =
    recentSessionId &&
    recentSessionEnd &&
    isWithinCorrectionWindow(recentSessionEnd)

  async function handleSubmit() {
    if (!sankalp) return
    if (!reason) {
      setError('Please select a reason.')
      return
    }

    const countNum = parseInt(count, 10)
    if (isNaN(countNum) || countNum < 0) {
      setError('Please enter a valid count.')
      return
    }

    setSaving(true)
    setError(null)

    try {
      const target = getEffectiveDailyTarget(sankalp)
      const correctedSessionId = crypto.randomUUID()
      const now = Date.now()

      // Create the corrected/added session record
      await createSession(db, {
        id: correctedSessionId,
        sankalpId: sankalp.id,
        timestampStart: now - 3600000, // approximate
        timestampEnd: now,
        mantraName: sankalp.ritualName,
        target,
        completedCount: countNum,
        durationSec: 0,
        exitState: 'MANUAL_ENTRY',
        isCorrected: false,
        localDate: date,
      })

      if (mode === 'correct' && recentSessionId) {
        // Mark original as corrected
        await markSessionCorrected(db, recentSessionId, correctedSessionId)

        // Create correction event
        await createCorrection(db, {
          id: crypto.randomUUID(),
          originalSessionId: recentSessionId,
          correctedSessionId,
          reason: reason as CorrectionReason,
          correctedAt: now,
          correctedCount: countNum,
        })
      }

      setOpen(false)
      onComplete()
    } catch (err) {
      setError('Failed to save correction.')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="space-y-3">
        {canCorrect && (
          <Button
            variant="ghost"
            fullWidth
            onClick={() => { setMode('correct'); setOpen(true) }}
          >
            Correct last session
          </Button>
        )}
        <Button
          variant="ghost"
          fullWidth
          onClick={() => { setMode('add'); setOpen(true) }}
        >
          Add missed session
        </Button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)}>
        <div className="space-y-6">
          <Label>{mode === 'correct' ? 'Correct last session' : 'Add missed session'}</Label>

          <div className="space-y-4">
            {/* Reason */}
            <div className="space-y-2">
              <Label>Reason</Label>
              <div className="space-y-2">
                {CORRECTION_REASONS.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setReason(r.value as CorrectionReason)}
                    className={cn(
                      'w-full text-left px-4 py-3 border font-inter text-sm transition-colors',
                      reason === r.value
                        ? 'border-gold text-bone bg-ash'
                        : 'border-ash text-stone hover:border-stone'
                    )}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Date (only for add mode) */}
            {mode === 'add' && (
              <div className="space-y-2">
                <Label>Date</Label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  max={toLocalDateString()}
                  className="w-full bg-dim border border-stone text-bone px-4 py-2 font-inter text-sm focus:outline-none focus:border-gold"
                />
              </div>
            )}

            {/* Count */}
            <div className="space-y-2">
              <Label>Count completed</Label>
              <input
                type="number"
                min={0}
                value={count}
                onChange={(e) => setCount(e.target.value)}
                placeholder="108"
                className="w-full bg-dim border border-stone text-bone px-4 py-2 font-inter text-sm focus:outline-none focus:border-gold placeholder:text-stone-dark"
              />
            </div>
          </div>

          {error && <p className="font-inter text-xs text-stone">{error}</p>}

          <div className="flex flex-col gap-3">
            <Button variant="primary" fullWidth onClick={handleSubmit} disabled={saving}>
              {saving ? 'Recording...' : 'Record'}
            </Button>
            <Button variant="ghost" fullWidth onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
