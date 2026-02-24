'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ScreenContainer } from '@/components/ui/ScreenContainer'
import { Button } from '@/components/ui/Button'
import { Label, SacredHeading, SacredDivider, Body } from '@/components/ui/Typography'
import { DotGrid } from './DotGrid'
import { CorrectionPanel } from './CorrectionPanel'
import { useSankalpContext } from '@/context/SankalpContext'
import { useSessions } from '@/hooks/useSessions'
import { useContinuity } from '@/hooks/useContinuity'
import { useDB } from '@/context/DBContext'
import { formatBeads } from '@/lib/utils/formatters'
import { downloadCSV } from '@/lib/export/csvExport'
import { buildBackupPayload, downloadJSON } from '@/lib/export/jsonExport'
import { isWithinCorrectionWindow } from '@/lib/db/correctionStore'

export function ContinuityScreen() {
  const router = useRouter()
  const db = useDB()
  const { sankalp } = useSankalpContext()
  const { sessions, totalBeads, refresh: refreshSessions } = useSessions(sankalp?.id)
  const [windowDays, setWindowDays] = useState<14 | 28>(14)
  const { dots, loading, refresh: refreshDots } = useContinuity(sankalp, windowDays)

  // Most recent session for correction window check
  const mostRecent = sessions[0]
  const canCorrect = mostRecent && isWithinCorrectionWindow(mostRecent.timestampEnd)

  async function handleRefresh() {
    await Promise.all([refreshSessions(), refreshDots()])
  }

  async function handleExportCSV() {
    downloadCSV(sessions)
  }

  async function handleExportJSON() {
    const payload = await buildBackupPayload(db)
    downloadJSON(payload)
  }

  return (
    <ScreenContainer>
      <div className="space-y-10 animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Label>Continuity</Label>
            <SacredHeading>Practice record</SacredHeading>
          </div>
          <button
            onClick={() => router.push('/')}
            className="font-inter text-xs text-stone hover:text-bone transition-colors pt-1"
          >
            ← Return
          </button>
        </div>

        <SacredDivider />

        {/* Dot grid */}
        {!loading && sankalp ? (
          <div className="space-y-4">
            <DotGrid dots={dots} />

            {/* Window toggle */}
            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={() => setWindowDays(14)}
                className={`font-inter text-xs tracking-widest uppercase transition-colors ${
                  windowDays === 14 ? 'text-gold' : 'text-stone hover:text-bone'
                }`}
              >
                14 days
              </button>
              <span className="text-stone-dark">·</span>
              <button
                onClick={() => setWindowDays(28)}
                className={`font-inter text-xs tracking-widest uppercase transition-colors ${
                  windowDays === 28 ? 'text-gold' : 'text-stone hover:text-bone'
                }`}
              >
                28 days
              </button>
            </div>
          </div>
        ) : !sankalp ? (
          <Body>No active vow. Set a sankalpa to begin.</Body>
        ) : (
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: windowDays }).map((_, i) => (
              <div key={i} className="aspect-square bg-ash opacity-30" />
            ))}
          </div>
        )}

        <SacredDivider />

        {/* Totals */}
        <div className="space-y-2">
          <p className="font-inter text-sm text-stone">
            Total beads offered:{' '}
            <span className="text-bone">{formatBeads(totalBeads)}</span>
          </p>
          <p className="font-inter text-sm text-stone">
            Sessions recorded:{' '}
            <span className="text-bone">{sessions.filter(s => s.exitState === 'COMPLETED').length}</span>
          </p>
        </div>

        <SacredDivider />

        {/* Ceremonial correction */}
        {sankalp && (
          <div className="space-y-4">
            <Label>Ceremonial correction</Label>
            <Body>
              Within 24 hours of a session, you may correct the record.
              Originals are always preserved.
            </Body>
            <CorrectionPanel
              recentSessionId={canCorrect ? mostRecent.id : undefined}
              recentSessionEnd={canCorrect ? mostRecent.timestampEnd : undefined}
              onComplete={handleRefresh}
            />
          </div>
        )}

        <SacredDivider />

        {/* Export */}
        <div className="space-y-4">
          <Label>Export</Label>
          <div className="flex flex-col gap-3">
            <Button variant="ghost" fullWidth onClick={handleExportCSV}>
              Export CSV
            </Button>
            <Button variant="ghost" fullWidth onClick={() => router.push('/backup')}>
              Backup &amp; Restore
            </Button>
          </div>
        </div>

        <div className="pt-4">
          <Button variant="ghost" fullWidth onClick={() => router.push('/')}>
            Return to practice
          </Button>
        </div>
      </div>
    </ScreenContainer>
  )
}
