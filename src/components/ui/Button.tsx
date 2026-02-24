'use client'

import { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

type ButtonVariant = 'primary' | 'ghost' | 'subtle' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  children: ReactNode
  fullWidth?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border border-gold text-gold hover:bg-gold hover:text-void active:bg-gold-dim active:text-void',
  ghost:
    'border border-stone text-stone hover:border-bone hover:text-bone active:text-stone',
  subtle:
    'text-stone hover:text-bone active:text-stone-light',
  danger:
    'border border-stone-dark text-stone hover:border-stone hover:text-bone',
}

export function Button({
  variant = 'primary',
  children,
  fullWidth = false,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'font-inter text-sm tracking-widest uppercase',
        'px-6 py-3 transition-colors duration-150',
        'focus:outline-none focus-visible:ring-1 focus-visible:ring-gold',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        fullWidth && 'w-full',
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
