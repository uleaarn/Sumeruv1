// Day boundary helpers — no external dependencies
// All dates use local time to avoid timezone surprises in practice tracking

/**
 * Returns a "YYYY-MM-DD" string in local time for a given timestamp or the current time.
 */
export function toLocalDateString(ts?: number): string {
  const d = ts ? new Date(ts) : new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Returns timestamp of local midnight for a given "YYYY-MM-DD" string.
 */
export function localMidnight(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d, 0, 0, 0, 0).getTime()
}

/**
 * Returns a "YYYY-MM-DD" string offset by `days` from a base date string.
 */
export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d + days)
  return toLocalDateString(date.getTime())
}

/**
 * Returns difference in calendar days between two "YYYY-MM-DD" strings.
 * Positive if b is after a.
 */
export function differenceInDays(a: string, b: string): number {
  return Math.round((localMidnight(b) - localMidnight(a)) / 86_400_000)
}

/**
 * Returns a list of "YYYY-MM-DD" strings for the last N days, inclusive of today,
 * ordered from oldest to newest.
 */
export function lastNDays(n: number, fromDate?: string): string[] {
  const today = fromDate ?? toLocalDateString()
  const days: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    days.push(addDays(today, -i))
  }
  return days
}

/**
 * Checks if a "YYYY-MM-DD" date is today in local time.
 */
export function isToday(dateStr: string): boolean {
  return dateStr === toLocalDateString()
}

/**
 * Compares two "YYYY-MM-DD" strings. Returns negative if a < b, 0 if equal, positive if a > b.
 */
export function compareDates(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}

/**
 * Returns the end date of a vow given start date and duration in days.
 * End date is the last day of practice (inclusive), so endDate = startDate + (durationDays - 1).
 */
export function computeEndDate(startDate: string, durationDays: number): string {
  return addDays(startDate, durationDays - 1)
}

/**
 * Returns a seeded pseudo-random integer for use in ephemeral aggregate line.
 * Same value for the same date, different each day.
 */
export function dailySeededNumber(min: number, max: number, dateStr?: string): number {
  const date = dateStr ?? toLocalDateString()
  // Simple deterministic hash of the date string
  let hash = 0
  for (let i = 0; i < date.length; i++) {
    hash = (hash * 31 + date.charCodeAt(i)) >>> 0
  }
  return min + (hash % (max - min + 1))
}
