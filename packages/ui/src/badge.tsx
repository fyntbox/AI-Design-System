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
          'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] border border-[var(--action-primary)]',
        secondary:
          'bg-[var(--surface-secondary)] text-[var(--text-secondary)] border border-[var(--border-default)]',
        outline:
          'bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)]',
        success:
          'bg-[var(--status-success-bg)] text-[var(--status-success-fg)] border border-[var(--status-success-border)]',
        warning:
          'bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)] border border-[var(--status-warning-border)]',
        danger:
          'bg-[var(--status-error-bg)] text-[var(--status-error-fg)] border border-[var(--status-error-border)]',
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
