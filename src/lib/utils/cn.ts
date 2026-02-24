/**
 * Simple class name merger — avoids pulling in clsx/tailwind-merge
 * for such a minimal use case.
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}
