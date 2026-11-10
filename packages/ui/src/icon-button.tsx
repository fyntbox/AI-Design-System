import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from './utils'

export const iconButtonVariants = cva(
  'inline-flex items-center justify-center shrink-0 rounded-[var(--radius-sm,6px)] transition-all focus:outline-none focus-visible:outline-none focus-visible:border-[var(--action-primary)] active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none font-medium',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] border border-[var(--border-default)] shadow-2xs',
        primary:
          'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] hover:opacity-90 shadow-xs border border-transparent',
        secondary:
          'bg-[var(--surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] border border-[var(--border-default)]',
        outline:
          'border border-[var(--border-default)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]',
        ghost:
          'text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] border border-transparent',
        danger:
          'bg-[var(--status-danger,#ef4444)] text-white hover:opacity-90 border border-transparent shadow-xs',
      },
      size: {
        sm: 'h-8 min-h-[32px] px-2.5 text-xs gap-1.5 [&_svg]:size-3.5',
        md: 'h-9 min-h-[36px] px-3 text-xs gap-2 [&_svg]:size-4',
        lg: 'h-10.5 min-h-[42px] px-4 text-sm gap-2.5 [&_svg]:size-5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
)

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {
  icon?: React.ReactNode
  label?: string
  'aria-label'?: string
  isLoading?: boolean
  children?: React.ReactNode
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant,
      size,
      icon,
      label,
      'aria-label': ariaLabel,
      isLoading,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const computedAriaLabel = ariaLabel || label || (typeof children === 'string' ? children : 'Action')

    return (
      <button
        ref={ref}
        type="button"
        aria-label={computedAriaLabel}
        disabled={disabled || isLoading}
        className={cn(iconButtonVariants({ variant, size }), className)}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="animate-spin" />
        ) : (
          <>
            {icon && <span className="inline-flex shrink-0 items-center justify-center">{icon}</span>}
            {(label || children) && <span className="truncate">{label || children}</span>}
          </>
        )}
      </button>
    )
  }
)
IconButton.displayName = 'IconButton'

