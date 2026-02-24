'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { ScreenContainer } from '@/components/ui/ScreenContainer'
import { Button } from '@/components/ui/Button'
import { Label, SacredHeading, SacredDivider, Body } from '@/components/ui/Typography'
import { Modal } from '@/components/ui/Modal'
import { useDB } from '@/context/DBContext'
import { useSankalpContext } from '@/context/SankalpContext'
import { buildBackupPayload, downloadJSON } from '@/lib/export/jsonExport'
import { validateBackupPayload, restoreBackup } from '@/lib/export/jsonImport'

export function BackupScreen() {
  const router = useRouter()
  const db = useDB()
  const { refresh } = useSankalpContext()
  const fileRef = useRef<HTMLInputElement>(null)

  const [importing, setImporting] = useState(false)
  const [validationMsg, setValidationMsg] = useState<string | null>(null)
  const [validationOk, setValidationOk] = useState(false)
  const [pendingPayload, setPendingPayload] = useState<unknown>(null)
  const [showConfirm, setShowConfirm] = useState(false)
  const [restoreComplete, setRestoreComplete] = useState(false)

  async function handleExport() {
    const payload = await buildBackupPayload(db)
    downloadJSON(payload)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const raw = JSON.parse(evt.target?.result as string)
        const result = validateBackupPayload(raw)
        if (result.ok) {
          setValidationMsg(`Valid backup from ${(raw as { exportedAt?: string }).exportedAt ?? 'unknown date'}.`)
          setValidationOk(true)
          setPendingPayload(result.payload)
        } else {
          setValidationMsg(`Invalid backup: ${result.error}`)
          setValidationOk(false)
          setPendingPayload(null)
        }
      } catch {
        setValidationMsg('Could not parse file as JSON.')
        setValidationOk(false)
        setPendingPayload(null)
      }
    }
    reader.readAsText(file)
  }

  async function handleRestore() {
    if (!pendingPayload) return
    setImporting(true)
    setShowConfirm(false)
    try {
      const { validateBackupPayload: validate } = await import('@/lib/export/jsonImport')
      const result = validate(pendingPayload)
      if (!result.ok) {
        setValidationMsg(`Restore failed: ${result.error}`)
        return
      }
      await restoreBackup(db, result.payload)
      await refresh()
      setRestoreComplete(true)
      setValidationMsg('Restore complete.')
    } catch (err) {
      setValidationMsg('Restore failed. Please try again.')
      console.error(err)
    } finally {
      setImporting(false)
    }
  }

  return (
    <ScreenContainer>
      <div className="space-y-10 animate-fade-in">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Label>Backup & Restore</Label>
            <SacredHeading>Your data</SacredHeading>
          </div>
          <button
            onClick={() => router.push('/continuity')}
            className="font-inter text-xs text-stone hover:text-bone transition-colors pt-1"
          >
            ← Return
          </button>
        </div>

        <SacredDivider />

        {/* Export */}
        <div className="space-y-4">
          <Label>Export backup</Label>
          <Body>
            Downloads a complete JSON backup of all your sessions, corrections, and vow data.
          </Body>
          <Button variant="primary" fullWidth onClick={handleExport}>
            Download JSON backup
          </Button>
        </div>

        <SacredDivider />

        {/* Import */}
        <div className="space-y-4">
          <Label>Restore from backup</Label>
          <Body>
            This will replace all current data with the backup contents.
            Original data cannot be recovered after restore.
          </Body>

          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <Button
            variant="ghost"
            fullWidth
            onClick={() => fileRef.current?.click()}
          >
            Select backup file
          </Button>

          {validationMsg && (
            <p className={`font-inter text-xs ${validationOk ? 'text-stone-light' : 'text-stone'}`}>
              {validationMsg}
            </p>
          )}

          {validationOk && !restoreComplete && (
            <Button
              variant="danger"
              fullWidth
              onClick={() => setShowConfirm(true)}
              disabled={importing}
            >
              {importing ? 'Restoring...' : 'Restore from this backup'}
            </Button>
          )}

          {restoreComplete && (
            <Button variant="ghost" fullWidth onClick={() => router.push('/')}>
              Return home
            </Button>
          )}
        </div>
      </div>

      {/* Confirm restore modal */}
      <Modal open={showConfirm} onClose={() => setShowConfirm(false)}>
        <div className="space-y-6">
          <SacredHeading>Replace all data?</SacredHeading>
          <Body>
            All current sessions, corrections, and vow data will be replaced.
            This cannot be undone.
          </Body>
          <div className="flex flex-col gap-3">
            <Button variant="danger" fullWidth onClick={handleRestore}>
              Confirm restore
            </Button>
            <Button variant="ghost" fullWidth onClick={() => setShowConfirm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </ScreenContainer>
  )
}
