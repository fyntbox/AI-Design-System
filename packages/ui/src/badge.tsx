import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from './utils'

export const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--surface-tertiary)] text-[var(--text-primary)] border border-[var(--border-default)]',
        primary:
          'bg-[var(--action-primary)] text-[var(--action-primary-foreground)]',
        secondary:
          'bg-[var(--surface-secondary)] text-[var(--text-secondary)] border border-[var(--border-default)]',
        outline:
          'bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)]',
        success:
          'bg-emerald-50 text-emerald-700 border border-emerald-200',
        warning:
          'bg-amber-50 text-amber-700 border border-amber-200',
        danger:
          'bg-red-50 text-red-700 border border-red-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  children?: React.ReactNode
}

export function Badge({ className, variant, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {children}
    </div>
  )
}
