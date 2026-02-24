'use client'

import { useRouter } from 'next/navigation'
import { ScreenContainer } from '@/components/ui/ScreenContainer'
import { Button } from '@/components/ui/Button'
import { SacredDivider, Label, SacredHeading, Body } from '@/components/ui/Typography'
import { SankalpaSummary } from './SankalpaSummary'
import { EphemeralAggregateLine } from './EphemeralAggregateLine'
import { RecalibrationModal } from '@/components/recalibration/RecalibrationModal'
import { useSankalpContext } from '@/context/SankalpContext'
import { useRitual } from '@/context/RitualContext'
import { useGapDetector } from '@/hooks/useGapDetector'
import { useSessions } from '@/hooks/useSessions'
import { useDB } from '@/context/DBContext'
import { applyRecalibration } from '@/lib/sankalpa/recalibration'
import { suggestRecalibrations } from '@/lib/sankalpa/sankalpLogic'
import type { RecalibrationAdjustment } from '@/types/sankalpa'
import { formatBeads } from '@/lib/utils/formatters'
import { useState } from 'react'

export function WorldScreen() {
  const router = useRouter()
  const db = useDB()
  const { dispatch } = useRitual()
  const { sankalp, refresh } = useSankalpContext()
  const { totalBeads } = useSessions(sankalp?.id)
  const { offerRecalibration } = useGapDetector(sankalp)
  const [showRecalib, setShowRecalib] = useState(false)
  const [recalibShown, setRecalibShown] = useState(false)

  // Show recalibration modal once per session after RETURN_RITUAL
  const shouldShowRecalib = offerRecalibration && !recalibShown && sankalp?.status === 'ACTIVE'

  async function handleApplyRecalibration(adjustment: RecalibrationAdjustment) {
    if (!sankalp) return
    await applyRecalibration(db, sankalp, adjustment)
    await refresh()
    setShowRecalib(false)
    setRecalibShown(true)
  }

  function handleStartPractice() {
    if (shouldShowRecalib && !recalibShown) {
      setShowRecalib(true)
      return
    }
    dispatch({ type: 'START_PRACTICE' })
  }

  return (
    <ScreenContainer>
      <div className="space-y-10 animate-fade-in">
        {/* App name */}
        <div>
          <Label>Sumeru</Label>
        </div>

        <SacredDivider />

        {/* Vow summary or empty state */}
        {sankalp && sankalp.status === 'ACTIVE' ? (
          <SankalpaSummary sankalp={sankalp} />
        ) : sankalp && sankalp.status === 'FULFILLED' ? (
          <div className="space-y-4">
            <SacredHeading>Vow fulfilled.</SacredHeading>
            <Body>
              {sankalp.ritualName} — {sankalp.durationDays} days complete.
            </Body>
          </div>
        ) : (
          <div className="space-y-4">
            <SacredHeading>No active vow.</SacredHeading>
            <Body>Set a sankalpa to begin your practice.</Body>
          </div>
        )}

        <SacredDivider />

        {/* Actions */}
        <div className="flex flex-col gap-4">
          {sankalp?.status === 'ACTIVE' && (
            <Button variant="primary" fullWidth onClick={handleStartPractice}>
              Begin practice
            </Button>
          )}

          <Button variant="ghost" fullWidth onClick={() => router.push('/continuity')}>
            Continuity
          </Button>

          <Button variant="subtle" fullWidth onClick={() => router.push('/setup')}>
            {sankalp ? 'Edit vow' : 'Set vow'}
          </Button>
        </div>

        {/* Total beads — only shown if any practice recorded */}
        {totalBeads > 0 && (
          <>
            <SacredDivider />
            <p className="font-inter text-sm text-stone text-center">
              Total beads offered: <span className="text-bone">{formatBeads(totalBeads)}</span>
            </p>
          </>
        )}

        {/* Spacer + ephemeral aggregate line */}
        <div className="pt-8">
          <EphemeralAggregateLine />
        </div>

        {/* About link */}
        <div className="text-center">
          <button
            onClick={() => router.push('/about')}
            className="font-inter text-xs text-stone-dark hover:text-stone transition-colors tracking-widest uppercase"
          >
            About
          </button>
        </div>
      </div>

      {/* Recalibration modal */}
      {sankalp && (
        <RecalibrationModal
          open={showRecalib}
          sankalp={sankalp}
          onApply={handleApplyRecalibration}
          onDismiss={() => {
            setShowRecalib(false)
            setRecalibShown(true)
            dispatch({ type: 'START_PRACTICE' })
          }}
        />
      )}
    </ScreenContainer>
  )
}
