import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react'
import { cn } from './utils'

export const toastVariants = cva(
  'pointer-events-auto relative flex w-full max-w-md items-start gap-3 rounded-[var(--radius-lg,8px)] border p-4 shadow-lg transition-all',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--surface-primary,#ffffff)] text-[var(--text-primary,#111827)] border-[var(--border-default,#e5e7eb)] shadow-slate-900/5',
        info:
          'bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-950/50 dark:text-blue-200 dark:border-blue-800',
        success:
          'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800',
        warning:
          'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800',
        danger:
          'bg-red-50 text-red-900 border-red-200 dark:bg-red-950/50 dark:text-red-200 dark:border-red-800',
      },
      size: {
        sm: 'p-3 text-xs',
        md: 'p-4 text-sm',
        lg: 'p-5 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
)

export interface ToastProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    VariantProps<typeof toastVariants> {
  title?: React.ReactNode
  description?: React.ReactNode
  icon?: React.ReactNode
  onClose?: () => void
  duration?: number
}

export const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      title,
      description,
      icon,
      onClose,
      children,
      ...props
    },
    ref
  ) => {
    const isUrgent = variant === 'danger' || variant === 'warning'

    const defaultIcon = React.useMemo(() => {
      if (icon !== undefined) return icon
      const iconClass = size === 'sm' ? 'size-4' : size === 'lg' ? 'size-6' : 'size-5'
      switch (variant) {
        case 'success':
          return <CheckCircle2 className={cn(iconClass, 'text-emerald-600 dark:text-emerald-400 shrink-0')} />
        case 'warning':
          return <AlertTriangle className={cn(iconClass, 'text-amber-600 dark:text-amber-400 shrink-0')} />
        case 'danger':
          return <AlertCircle className={cn(iconClass, 'text-red-600 dark:text-red-400 shrink-0')} />
        case 'info':
          return <Info className={cn(iconClass, 'text-blue-600 dark:text-blue-400 shrink-0')} />
        default:
          return <Info className={cn(iconClass, 'text-[var(--text-secondary,#6b7280)] shrink-0')} />
      }
    }, [icon, variant, size])

    return (
      <div
        ref={ref}
        role={isUrgent ? 'alert' : 'status'}
        aria-live={isUrgent ? 'assertive' : 'polite'}
        className={cn(toastVariants({ variant, size }), className)}
        {...props}
      >
        {defaultIcon}
        <div className="flex-1 space-y-1">
          {title && <div className="font-semibold leading-none tracking-tight">{title}</div>}
          {description && <div className="text-muted-foreground text-xs leading-relaxed opacity-90">{description}</div>}
          {children}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-sm,4px)] text-[var(--text-secondary,#6b7280)] opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring,var(--action-primary,#2563eb))]"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    )
  }
)
Toast.displayName = 'Toast'

export const ToastTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn('font-semibold leading-none tracking-tight', className)}
    {...props}
  />
))
ToastTitle.displayName = 'ToastTitle'

export const ToastDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-xs leading-relaxed opacity-90', className)}
    {...props}
  />
))
ToastDescription.displayName = 'ToastDescription'
