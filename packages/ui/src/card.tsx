import * as React from 'react'
import { cn } from './utils'

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'elevated' | 'filled' | 'outlined'
  children?: React.ReactNode
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, children, ...props }, ref) => {
    const isInteractive = Boolean(props.onClick)
    const variantStyles = variant
      ? {
          elevated:
            'shadow-md bg-[var(--surface-primary,#ffffff)] border border-[var(--border-subtle,#e6e0e9)] text-[var(--text-primary)]',
          filled: 'border-0 bg-[var(--surface-secondary,#ece6f0)] text-[var(--text-primary)]',
          outlined:
            'shadow-none bg-transparent border border-[var(--border-default,#cac4d0)] text-[var(--text-primary)]',
        }[variant]
      : 'border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] text-[var(--foreground)]'

    return (
      <div
        ref={ref}
        role={isInteractive ? (props.role || 'button') : props.role}
        tabIndex={isInteractive ? (props.tabIndex ?? 0) : props.tabIndex}
        onKeyDown={
          isInteractive
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  ;(props.onClick as any)?.(e)
                }
                props.onKeyDown?.(e)
              }
            : props.onKeyDown
        }
        className={cn(
          'rounded-[var(--radius-lg)]',
          variantStyles,
          isInteractive && 'cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--border-strong)]',
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
Card.displayName = 'Card'

export const CardHeader = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1.5 p-6', className)}
      {...props}
    >
      {children}
    </div>
  )
)
CardHeader.displayName = 'CardHeader'

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement> & { children?: React.ReactNode }>(
  ({ className, children, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn(
        'text-base font-semibold leading-none tracking-tight text-[var(--text-primary)]',
        className
      )}
      {...props}
    >
      {children}
    </h3>
  )
)
CardTitle.displayName = 'CardTitle'

export const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement> & { children?: React.ReactNode }>(
  ({ className, children, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-xs text-[var(--text-muted)] leading-relaxed', className)}
      {...props}
    >
      {children}
    </p>
  )
)
CardDescription.displayName = 'CardDescription'

export const CardContent = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn('p-6 pt-0', className)} {...props}>
      {children}
    </div>
  )
)
CardContent.displayName = 'CardContent'

export const CardFooter = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center p-6 pt-0', className)}
      {...props}
    >
      {children}
    </div>
  )
)
CardFooter.displayName = 'CardFooter'
