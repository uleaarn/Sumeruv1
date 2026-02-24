import { ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

interface TextProps {
  children: ReactNode
  className?: string
}

/** Large mantra/sacred text in Spectral serif */
export function MantraText({ children, className }: TextProps) {
  return (
    <p
      className={cn(
        'font-spectral text-3xl text-bone leading-relaxed',
        className
      )}
    >
      {children}
    </p>
  )
}

/** Section heading — Spectral, moderate size */
export function SacredHeading({ children, className }: TextProps) {
  return (
    <h1
      className={cn(
        'font-spectral text-2xl font-normal text-bone tracking-wide',
        className
      )}
    >
      {children}
    </h1>
  )
}

/** Subtitle / label text in Inter */
export function Label({ children, className }: TextProps) {
  return (
    <p
      className={cn(
        'font-inter text-xs tracking-widest uppercase text-stone',
        className
      )}
    >
      {children}
    </p>
  )
}

/** Body text */
export function Body({ children, className }: TextProps) {
  return (
    <p
      className={cn('font-inter text-sm text-stone-light leading-relaxed', className)}
    >
      {children}
    </p>
  )
}

/** Gold accent text */
export function GoldText({ children, className }: TextProps) {
  return (
    <span className={cn('text-gold', className)}>{children}</span>
  )
}

/** Thin horizontal divider */
export function SacredDivider({ className }: { className?: string }) {
  return <div className={cn('sacred-divider my-8', className)} />
}
