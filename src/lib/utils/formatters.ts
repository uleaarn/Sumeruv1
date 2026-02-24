/**
 * Format a count with optional target, e.g. "54 / 108"
 */
export function formatCount(current: number, target: number): string {
  return `${current} / ${target}`
}

/**
 * Format elapsed seconds as "Xm Ys" or "Xs"
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return s > 0 ? `${m}m ${s}s` : `${m}m`
}

/**
 * Format a large number with thin spaces for readability: 1 000 or 10 000
 */
export function formatBeads(n: number): string {
  return n.toLocaleString('en-IN')
}

/**
 * Format a local "YYYY-MM-DD" date string as a human-readable date.
 * e.g. "23 Feb" or "23 Feb 2026"
 */
export function formatLocalDate(dateStr: string, includeYear = false): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const dayStr = String(d)
  const monthStr = date.toLocaleString('en-US', { month: 'short' })
  return includeYear ? `${dayStr} ${monthStr} ${y}` : `${dayStr} ${monthStr}`
}

/**
 * Format a "YYYY-MM-DD" date as a short day label for dot grid: "M", "T", etc.
 */
export function formatDayLetter(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleString('en-US', { weekday: 'short' }).charAt(0)
}

/**
 * Format Day N of M, e.g. "Day 12 of 40"
 */
export function formatDayOf(day: number, total: number): string {
  return `Day ${day} of ${total}`
}
