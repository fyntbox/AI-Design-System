import * as React from 'react'
import {
  Info,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  X,
} from 'lucide-react'
import { cn } from './utils'

export interface AlertBannerAction {
  label: string
  onClick: () => void
}

export interface AlertBannerProps {
  variant?: 'info' | 'success' | 'warning' | 'error'
  title?: string
  children: React.ReactNode
  action?: AlertBannerAction
  onClose?: () => void
  className?: string
}

const variantStyles = {
  info: {
    container:
      'border-[var(--status-info-border)] bg-[var(--status-info-bg)] text-[var(--status-info-fg)]',
    icon: Info,
    iconColor: 'text-[var(--status-info-fg)]',
    actionBtn:
      'text-[var(--status-info-fg)] hover:opacity-80',
  },
  success: {
    container:
      'border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-fg)]',
    icon: CheckCircle2,
    iconColor: 'text-[var(--status-success-fg)]',
    actionBtn:
      'text-[var(--status-success-fg)] hover:opacity-80',
  },
  warning: {
    container:
      'border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]',
    icon: AlertTriangle,
    iconColor: 'text-[var(--status-warning-fg)]',
    actionBtn:
      'text-[var(--status-warning-fg)] hover:opacity-80',
  },
  error: {
    container:
      'border-[var(--status-error-border)] bg-[var(--status-error-bg)] text-[var(--status-error-fg)]',
    icon: AlertCircle,
    iconColor: 'text-[var(--status-error-fg)]',
    actionBtn:
      'text-[var(--status-error-fg)] hover:opacity-80',
  },
}

export function AlertBanner({
  variant = 'info',
  title,
  children,
  action,
  onClose,
  className,
}: AlertBannerProps) {
  const currentVariant = variantStyles[variant] || variantStyles.info
  const IconComponent = currentVariant.icon

  return (
    <div
      role="alert"
      className={cn(
        'relative flex items-start gap-3 rounded-[var(--radius-md,8px)] border p-3.5 text-xs sm:text-sm transition-all',
        currentVariant.container,
        className
      )}
    >
      <IconComponent
        className={cn('h-4 w-4 shrink-0 mt-0.5', currentVariant.iconColor)}
        aria-hidden="true"
      />

      <div className="flex-1 space-y-0.5">
        {title && <h5 className="font-semibold leading-snug">{title}</h5>}
        <div className="leading-relaxed opacity-90">{children}</div>
      </div>

      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={cn(
            'shrink-0 rounded-sm px-2 py-1 text-xs font-medium underline underline-offset-2 transition-colors cursor-pointer',
            currentVariant.actionBtn
          )}
        >
          {action.label}
        </button>
      )}

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="shrink-0 rounded-sm p-1 opacity-70 hover:opacity-100 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}

