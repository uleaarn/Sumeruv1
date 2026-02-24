'use client'

import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { SacredHeading, Body } from '@/components/ui/Typography'

interface ExitModalProps {
  open: boolean
  onContinue: () => void
  onPause: () => void
}

export function ExitModal({ open, onContinue, onPause }: ExitModalProps) {
  return (
    <Modal open={open}>
      <div className="space-y-6">
        <SacredHeading>Leave the practice?</SacredHeading>
        <Body>Your count will be preserved for this session.</Body>
        <div className="flex flex-col gap-3 pt-2">
          <Button variant="primary" fullWidth onClick={onContinue}>
            Continue
          </Button>
          <Button variant="ghost" fullWidth onClick={onPause}>
            Pause
          </Button>
        </div>
      </div>
    </Modal>
  )
}
