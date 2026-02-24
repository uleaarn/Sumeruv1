import { ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

interface ScreenContainerProps {
  children: ReactNode
  className?: string
  centered?: boolean
}

export function ScreenContainer({ children, className, centered = false }: ScreenContainerProps) {
  return (
    <main
      className={cn(
        'min-h-screen min-h-dvh bg-void text-bone',
        'px-6 py-12',
        'w-full max-w-ritual mx-auto',
        centered && 'flex flex-col items-center justify-center',
        className
      )}
    >
      {children}
    </main>
  )
}
