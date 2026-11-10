'use client'

import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { AlertTriangle, AlertCircle, X } from 'lucide-react'
import { Button } from './button'
import { cn } from './utils'

export interface ConfirmationDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string | React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'default' | 'destructive'
  onConfirm: () => void | Promise<void>
  onCancel?: () => void
  loading?: boolean
  className?: string
}

export function ConfirmationDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  onConfirm,
  onCancel,
  loading = false,
  className,
}: ConfirmationDialogProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleConfirm = async () => {
    try {
      setIsSubmitting(true)
      await onConfirm()
      onOpenChange(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    }
    onOpenChange(false)
  }

  const isBusy = loading || isSubmitting
  const isDestructive = variant === 'destructive'

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--bg-overlay)] backdrop-blur-xs transition-opacity animate-in fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <DialogPrimitive.Content
            className={cn(
              'relative w-full max-w-md overflow-hidden rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--bg-modal)] p-6 shadow-xl transition-all animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
              className
            )}
          >
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                  isDestructive
                    ? 'bg-[var(--status-error-bg)] text-[var(--status-error-fg)] border border-[var(--status-error-border)]'
                    : 'bg-[var(--surface-tertiary)] text-[var(--text-primary)]'
                )}
              >
                {isDestructive ? (
                  <AlertTriangle className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
              </div>

              <div className="flex-1 space-y-1.5">
                <DialogPrimitive.Title className="text-base font-semibold text-[var(--text-primary)]">
                  {title}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {description}
                </DialogPrimitive.Description>
              </div>

              <DialogPrimitive.Close
                onClick={handleCancel}
                disabled={isBusy}
                className="absolute top-4 right-4 rounded-sm p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:outline-none focus-visible:border-[var(--action-primary)] border border-transparent disabled:pointer-events-none"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </DialogPrimitive.Close>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleCancel}
                disabled={isBusy}
              >
                {cancelLabel}
              </Button>
              <Button
                type="button"
                variant={isDestructive ? 'destructive' : 'primary'}
                size="md"
                onClick={handleConfirm}
                loading={isBusy}
              >
                {confirmLabel}
              </Button>
            </div>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

