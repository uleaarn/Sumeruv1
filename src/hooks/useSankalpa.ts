'use client'

import { useSankalpContext } from '@/context/SankalpContext'
import type { SankalpRecord } from '@/types/sankalpa'

export function useSankalpa(): {
  sankalp: SankalpRecord | null
  loading: boolean
  refresh: () => Promise<void>
} {
  return useSankalpContext()
}
