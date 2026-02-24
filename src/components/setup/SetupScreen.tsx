'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ScreenContainer } from '@/components/ui/ScreenContainer'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Label, SacredHeading, SacredDivider, Body } from '@/components/ui/Typography'
import { RitualPicker } from './RitualPicker'
import { DurationSelector } from './DurationSelector'
import { TargetSelector } from './TargetSelector'
import { useDB } from '@/context/DBContext'
import { useSankalpContext } from '@/context/SankalpContext'
import { getActiveSankalp, createSankalp, releaseActiveSankalp } from '@/lib/db/sankalpStore'
import { RITUAL_CANON, DEFAULT_TARGET, DurationOption } from '@/lib/utils/constants'
import { toLocalDateString, computeEndDate } from '@/lib/utils/dateUtils'
import type { RitualCanonEntry } from '@/lib/utils/constants'
import type { SankalpRecord } from '@/types/sankalpa'

export function SetupScreen() {
  const db = useDB()
  const router = useRouter()
  const { sankalp, refresh } = useSankalpContext()

  const [selectedRitual, setSelectedRitual] = useState<RitualCanonEntry>(RITUAL_CANON[0])
  const [customName, setCustomName] = useState('')
  const [target, setTarget] = useState<number>(DEFAULT_TARGET)
  const [duration, setDuration] = useState<DurationOption>(40)
  const [showReleaseConfirm, setShowReleaseConfirm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // If editing an existing active vow, pre-fill
  useEffect(() => {
    if (sankalp) {
      const canon = RITUAL_CANON.find((r) => r.id === sankalp.ritualId)
      if (canon) {
        setSelectedRitual(canon)
      } else {
        setSelectedRitual({ id: 'custom', name: sankalp.ritualName, mantraText: sankalp.mantraText, tradition: '', intention: sankalp.intention })
        setCustomName(sankalp.ritualName)
      }
      setTarget(sankalp.dailyTarget)
      setDuration(sankalp.durationDays as DurationOption)
    }
  }, [sankalp])

  function handleRitualChange(entry: RitualCanonEntry) {
    setSelectedRitual(entry)
    if (entry.id !== 'custom') setCustomName('')
  }

  async function handleSubmit() {
    const ritualName = selectedRitual.id === 'custom' ? customName.trim() : selectedRitual.name
    if (!ritualName) {
      setError('Please name your mantra.')
      return
    }
    if (target < 1) {
      setError('Daily target must be at least 1.')
      return
    }

    // If there's an active vow and we're creating a new one, confirm release
    if (sankalp && !showReleaseConfirm) {
      setShowReleaseConfirm(true)
      return
    }

    setSaving(true)
    setError(null)

    try {
      if (sankalp) {
        await releaseActiveSankalp(db)
      }

      const startDate = toLocalDateString()
      const newRecord: SankalpRecord = {
        id: crypto.randomUUID(),
        isActive: true,
        status: 'ACTIVE',
        ritualId: selectedRitual.id,
        ritualName,
        mantraText: selectedRitual.id === 'custom' ? customName.trim() : selectedRitual.mantraText,
        tradition: selectedRitual.tradition ?? '',
        intention: selectedRitual.intention ?? '',
        dailyTarget: target,
        durationDays: duration,
        startDate,
        endDate: computeEndDate(startDate, duration),
        recalibrations: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      await createSankalp(db, newRecord)
      await refresh()
      router.push('/')
    } catch (err) {
      setError('Failed to save. Please try again.')
      console.error(err)
    } finally {
      setSaving(false)
      setShowReleaseConfirm(false)
    }
  }

  return (
    <ScreenContainer>
      <div className="space-y-10">
        {/* Header */}
        <div className="space-y-2">
          <Label>Sankalpa</Label>
          <SacredHeading>{sankalp ? 'Reconsecrate the vow' : 'Set your vow'}</SacredHeading>
        </div>

        <SacredDivider />

        {/* Ritual selection */}
        <div className="space-y-4">
          <Label>Choose a practice</Label>
          <RitualPicker selectedId={selectedRitual.id} onChange={handleRitualChange} />

          {selectedRitual.id === 'custom' && (
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Name your mantra..."
              maxLength={80}
              className="w-full bg-dim border border-stone text-bone px-4 py-3 font-spectral text-lg focus:outline-none focus:border-gold placeholder:text-stone-dark"
              autoFocus
            />
          )}
        </div>

        <SacredDivider />

        {/* Daily target */}
        <div className="space-y-4">
          <Label>Daily offering</Label>
          <TargetSelector value={target} onChange={setTarget} />
        </div>

        <SacredDivider />

        {/* Duration */}
        <div className="space-y-4">
          <Label>Duration</Label>
          <DurationSelector selected={duration} onChange={setDuration} />
        </div>

        {error && (
          <p className="font-inter text-xs text-stone">{error}</p>
        )}

        <SacredDivider />

        {/* Actions */}
        <div className="flex flex-col gap-4">
          <Button
            variant="primary"
            fullWidth
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? 'Consecrating...' : 'Consecrate vow'}
          </Button>

          {sankalp && (
            <Button variant="ghost" fullWidth onClick={() => router.push('/')}>
              Return without changes
            </Button>
          )}
        </div>
      </div>

      {/* Release confirmation modal */}
      <Modal open={showReleaseConfirm} onClose={() => setShowReleaseConfirm(false)}>
        <div className="space-y-6">
          <SacredHeading>Release current vow?</SacredHeading>
          <Body>
            Your active vow will be marked Released. Its continuity record will remain intact.
          </Body>
          <div className="flex flex-col gap-3 pt-2">
            <Button variant="primary" fullWidth onClick={handleSubmit} disabled={saving}>
              {saving ? 'Releasing...' : 'Release and consecrate new vow'}
            </Button>
            <Button variant="ghost" fullWidth onClick={() => setShowReleaseConfirm(false)}>
              Return
            </Button>
          </div>
        </div>
      </Modal>
    </ScreenContainer>
  )
}
