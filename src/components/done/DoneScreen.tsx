'use client'

import { useState, useEffect, useRef } from 'react'
import { useRitual } from '@/context/RitualContext'
import { useSankalpContext } from '@/context/SankalpContext'
import { useDB } from '@/context/DBContext'
import { ScreenContainer } from '@/components/ui/ScreenContainer'
import { Button } from '@/components/ui/Button'
import { SacredHeading, Label, SacredDivider } from '@/components/ui/Typography'
import { createSession, addReflection } from '@/lib/db/sessionStore'
import { getEffectiveDailyTarget } from '@/lib/sankalpa/sankalpLogic'
import { toLocalDateString } from '@/lib/utils/dateUtils'
import { formatDuration } from '@/lib/utils/formatters'
import { resetCounter } from '@/lib/practice/counter'
import { cn } from '@/lib/utils/cn'

interface PracticeData {
  count: number
  elapsed: number
  start: number
  exitState: string
}

export function DoneScreen() {
  const { dispatch } = useRitual()
  const { sankalp, refresh } = useSankalpContext()
  const db = useDB()
  const [reflection, setReflection] = useState('')
  const [saved, setSaved] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [practiceData, setPracticeData] = useState<PracticeData | null>(null)
  const saveAttempted = useRef(false)

  useEffect(() => {
    const raw = sessionStorage.getItem('sumeru_partial')
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as PracticeData
        setPracticeData(parsed)
        sessionStorage.removeItem('sumeru_partial')
      } catch {
        setPracticeData({ count: 0, elapsed: 0, start: Date.now(), exitState: 'DEFERRED' })
      }
    } else {
      setPracticeData({ count: 0, elapsed: 0, start: Date.now(), exitState: 'DEFERRED' })
    }
  }, [])

  // Save session record once data is available
  useEffect(() => {
    if (saveAttempted.current || !practiceData || !sankalp) return
    saveAttempted.current = true

    const id = crypto.randomUUID()
    setSessionId(id)
    const target = getEffectiveDailyTarget(sankalp)

    createSession(db, {
      id,
      sankalpId: sankalp.id,
      timestampStart: practiceData.start,
      timestampEnd: Date.now(),
      mantraName: sankalp.ritualName,
      target,
      completedCount: practiceData.count,
      durationSec: practiceData.elapsed,
      exitState: practiceData.count >= target ? 'COMPLETED' : 'DEFERRED',
      isCorrected: false,
      localDate: toLocalDateString(practiceData.start),
    })
      .then(() => {
        setSaved(true)
        resetCounter()
      })
      .catch(console.error)
  }, [practiceData, sankalp, db])

  async function handleSubmit() {
    if (sessionId && reflection.trim()) {
      await addReflection(db, sessionId, reflection.trim())
    }
    await refresh()
    dispatch({ type: 'REFLECTION_SUBMITTED', word: reflection.trim() || undefined })
  }

  const target = sankalp ? getEffectiveDailyTarget(sankalp) : 108
  const isComplete = practiceData && practiceData.count >= target

  return (
    <ScreenContainer>
      <div className="space-y-10 animate-fade-in">
        <div className="space-y-2">
          <Label>Practice complete</Label>
          <SacredHeading>
            {isComplete ? 'Vow honored for today.' : 'Practice recorded.'}
          </SacredHeading>
        </div>

        <SacredDivider />

        {practiceData && (
          <div className="space-y-3">
            <div className="flex justify-between font-inter text-sm">
              <span className="text-stone">Beads offered</span>
              <span className="text-bone">{practiceData.count}</span>
            </div>
            <div className="flex justify-between font-inter text-sm">
              <span className="text-stone">Duration</span>
              <span className="text-bone">{formatDuration(practiceData.elapsed)}</span>
            </div>
          </div>
        )}

        <SacredDivider />

        <div className="space-y-4">
          <Label>A word, if you wish</Label>
          <input
            type="text"
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="stillness · gratitude · clarity..."
            maxLength={40}
            className={cn(
              'w-full bg-transparent border-b border-ash text-bone',
              'px-0 py-3 font-spectral text-xl',
              'focus:outline-none focus:border-stone',
              'placeholder:text-stone-dark placeholder:font-inter placeholder:text-sm'
            )}
          />
        </div>

        <div className="flex flex-col gap-4 pt-4">
          <Button
            variant="primary"
            fullWidth
            onClick={handleSubmit}
            disabled={!saved}
          >
            {saved ? 'Return' : 'Saving...'}
          </Button>
        </div>
      </div>
    </ScreenContainer>
  )
}
