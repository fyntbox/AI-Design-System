import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Info, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react'
import { cn } from './utils'

export const alertVariants = cva(
  'relative w-full min-w-[350px] rounded-[var(--radius-lg)] border p-4 text-xs [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--surface-secondary)] text-[var(--text-primary)] border-[var(--border-default)]',
        info:
          'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20 [&>svg]:text-blue-500',
        success:
          'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/20 [&>svg]:text-emerald-500',
        warning:
          'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/20 [&>svg]:text-amber-500',
        error:
          'bg-red-500/10 text-red-800 dark:text-red-300 border-red-500/20 [&>svg]:text-red-500',
        danger:
          'bg-red-500/10 text-red-800 dark:text-red-300 border-red-500/20 [&>svg]:text-red-500',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  icon?: React.ReactNode
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = 'default', icon, children, ...props }, ref) => {
    const isUrgent = variant === 'error' || variant === 'danger' || variant === 'warning'

    const defaultIcon = React.useMemo(() => {
      if (icon !== undefined) return icon
      switch (variant) {
        case 'success':
          return <CheckCircle2 className="size-4" />
        case 'warning':
          return <AlertTriangle className="size-4" />
        case 'error':
        case 'danger':
          return <AlertCircle className="size-4" />
        case 'info':
        default:
          return <Info className="size-4" />
      }
    }, [icon, variant])

    return (
      <div
        ref={ref}
        role={isUrgent ? 'alert' : 'status'}
        className={cn(alertVariants({ variant }), className)}
        {...props}
      >
        {defaultIcon}
        <div>{children}</div>
      </div>
    )
  }
)
Alert.displayName = 'Alert'

export const AlertTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, children, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn('mb-1 font-semibold leading-none tracking-tight text-inherit', className)}
    {...props}
  >
    {children}
  </h5>
))
AlertTitle.displayName = 'AlertTitle'

export const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('text-xs text-inherit opacity-90 [&_p]:leading-relaxed', className)}
    {...props}
  >
    {children}
  </div>
))
AlertDescription.displayName = 'AlertDescription'

