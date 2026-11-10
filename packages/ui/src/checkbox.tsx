'use client'

import * as React from 'react'
import { Check, Minus } from 'lucide-react'
import { cn } from './utils'

export interface CheckboxProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked?: boolean | 'indeterminate'
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: React.ReactNode
  description?: React.ReactNode
  variant?: 'default' | 'card'
  size?: 'sm' | 'md' | 'lg'
  name?: string
  value?: string
  required?: boolean
}

export const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(
  (
    {
      checked: controlledChecked,
      defaultChecked = false,
      onCheckedChange,
      label,
      description,
      variant = 'default',
      size = 'md',
      disabled = false,
      className,
      id: customId,
      name,
      value,
      required,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId()
    const id = customId || generatedId

    const [uncontrolledChecked, setUncontrolledChecked] = React.useState<boolean | 'indeterminate'>(defaultChecked)
    const isControlled = controlledChecked !== undefined
    const isChecked = isControlled ? controlledChecked : uncontrolledChecked

    const toggle = () => {
      if (disabled) return
      const nextChecked = isChecked === 'indeterminate' ? true : !isChecked
      if (!isControlled) {
        setUncontrolledChecked(nextChecked)
      }
      onCheckedChange?.(Boolean(nextChecked))
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        toggle()
      }
      props.onKeyDown?.(e)
    }

    const boxSizes: Record<string, string> = {
      sm: 'h-3.5 w-3.5 rounded-[var(--radius-sm,4px)]',
      md: 'h-4.5 w-4.5 rounded-[var(--radius-sm,4px)]',
      lg: 'h-5 w-5 rounded-[var(--radius-md,6px)]',
    }

    const iconSizes: Record<string, string> = {
      sm: 'h-2.5 w-2.5',
      md: 'h-3 w-3',
      lg: 'h-3.5 w-3.5',
    }

    const ariaCheckedState: boolean | 'mixed' =
      isChecked === 'indeterminate' ? 'mixed' : Boolean(isChecked)

    const checkboxElement = (
      <div className="relative flex items-center justify-center min-h-[44px] min-w-[44px]">
        <button
          ref={ref}
          type="button"
          role="checkbox"
          id={id}
          aria-checked={ariaCheckedState}
          aria-disabled={disabled || undefined}
          aria-required={required || undefined}
          disabled={disabled}
          onClick={toggle}
          onKeyDown={handleKeyDown}
          className={cn(
            'inline-flex items-center justify-center transition-colors cursor-pointer select-none border',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action-primary)] focus-visible:ring-offset-2',
            boxSizes[size] || boxSizes.md,
            isChecked
              ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] border-[var(--action-primary)]'
              : 'bg-[var(--surface-primary)] border-[var(--border-default)] hover:border-[var(--border-strong)] text-transparent',
            disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
            className
          )}
          {...props}
        >
          {isChecked === 'indeterminate' ? (
            <Minus className={cn('stroke-[3]', iconSizes[size] || iconSizes.md)} />
          ) : isChecked ? (
            <Check className={cn('stroke-[3]', iconSizes[size] || iconSizes.md)} />
          ) : null}
        </button>
      </div>
    )

    if (!label && !description) {
      return checkboxElement
    }

    if (variant === 'card') {
      return (
        <label
          htmlFor={id}
          className={cn(
            'group flex items-start gap-3 p-3.5 rounded-[var(--radius-md,8px)] border transition-all cursor-pointer select-none',
            isChecked
              ? 'border-[var(--action-primary)] bg-[var(--surface-secondary)]/50 shadow-2xs'
              : 'border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--surface-primary)]',
            disabled && 'opacity-50 pointer-events-none cursor-not-allowed'
          )}
        >
          <div className="shrink-0 -mt-2.5 -ml-2.5">{checkboxElement}</div>
          <div className="space-y-0.5 text-left pt-2.5">
            {label && (
              <span className="block text-sm font-medium text-[var(--text-primary)] leading-tight">
                {label}
              </span>
            )}
            {description && (
              <span className="block text-xs text-[var(--text-secondary)] leading-relaxed">
                {description}
              </span>
            )}
          </div>
        </label>
      )
    }

    return (
      <label
        htmlFor={id}
        className={cn(
          'inline-flex items-start gap-2.5 cursor-pointer select-none',
          disabled && 'opacity-50 pointer-events-none cursor-not-allowed'
        )}
      >
        <div className="shrink-0 -my-2.5 -ml-2.5">{checkboxElement}</div>
        <div className="space-y-0.5 text-left pt-2.5">
          {label && (
            <span className="block text-sm font-medium text-[var(--text-primary)] leading-tight">
              {label}
            </span>
          )}
          {description && (
            <span className="block text-xs text-[var(--text-secondary)] leading-relaxed">
              {description}
            </span>
          )}
        </div>
      </label>
    )
  }
)

Checkbox.displayName = 'Checkbox'

