import type { SessionRecord } from '@/types/session'

function escapeCSV(val: string | number | undefined): string {
  if (val == null) return ''
  const s = String(val)
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

export function sessionsToCSV(sessions: SessionRecord[]): string {
  const headers = [
    'date',
    'mantra',
    'target',
    'completed',
    'duration_sec',
    'exit_state',
    'reflection',
    'is_corrected',
  ]

  const rows = sessions
    .slice()
    .sort((a, b) => a.timestampStart - b.timestampStart)
    .map((s) => [
      escapeCSV(s.localDate),
      escapeCSV(s.mantraName),
      escapeCSV(s.target),
      escapeCSV(s.completedCount),
      escapeCSV(s.durationSec),
      escapeCSV(s.exitState),
      escapeCSV(s.reflectionWord),
      escapeCSV(s.isCorrected ? 'true' : 'false'),
    ])

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
}

export function downloadCSV(sessions: SessionRecord[]): void {
  const csv = sessionsToCSV(sessions)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sumeru-sessions-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
