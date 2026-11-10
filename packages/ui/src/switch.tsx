'use client'

import * as React from 'react'
import { cn } from './utils'

export interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  variant?: 'disabled' | 'enabled' | 'default' | 'checked'
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  label?: React.ReactNode
  description?: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      variant,
      checked: controlledChecked,
      defaultChecked = false,
      onCheckedChange,
      label,
      description,
      size = 'md',
      disabled = false,
      className,
      id: customId,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId()
    const id = customId || generatedId

    const initialChecked = defaultChecked || (variant === 'enabled' || variant === 'checked')
    const [uncontrolledChecked, setUncontrolledChecked] = React.useState(initialChecked)
    const isControlled = controlledChecked !== undefined
    const isChecked = isControlled ? controlledChecked : uncontrolledChecked

    const toggle = () => {
      if (disabled) return
      const next = !isChecked
      if (!isControlled) {
        setUncontrolledChecked(next)
      }
      onCheckedChange?.(next)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        toggle()
      }
      props.onKeyDown?.(e)
    }

    const trackDimensions: Record<string, string> = {
      sm: 'h-4 w-7',
      md: 'h-5 w-9',
      lg: 'h-6 w-11',
    }

    const thumbDimensions: Record<string, string> = {
      sm: 'h-3 w-3 translate-x-0.5 data-[state=checked]:translate-x-3.5',
      md: 'h-4 w-4 translate-x-0.5 data-[state=checked]:translate-x-4.5',
      lg: 'h-5 w-5 translate-x-0.5 data-[state=checked]:translate-x-5.5',
    }

    const switchElement = (
      <div className="relative flex items-center justify-center min-h-[44px] min-w-[44px]">
        <button
          ref={ref}
          type="button"
          role="switch"
          id={id}
          aria-checked={isChecked}
          aria-disabled={disabled || undefined}
          data-state={isChecked ? 'checked' : 'unchecked'}
          disabled={disabled}
          onClick={toggle}
          onKeyDown={handleKeyDown}
          className={cn(
            'inline-flex shrink-0 items-center rounded-full transition-colors cursor-pointer border border-transparent select-none',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action-primary)] focus-visible:ring-offset-2',
            trackDimensions[size] || trackDimensions.md,
            isChecked
              ? 'bg-[var(--action-primary)]'
              : 'bg-neutral-200 dark:bg-neutral-700 border border-neutral-300 dark:border-neutral-600',
            disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
            className
          )}
          {...props}
        >
          <span
            data-state={isChecked ? 'checked' : 'unchecked'}
            className={cn(
              'pointer-events-none block rounded-full shadow-sm ring-0 transition-all duration-200 ease-in-out',
              thumbDimensions[size] || thumbDimensions.md,
              isChecked
                ? 'bg-white shadow-md'
                : 'bg-neutral-400 dark:bg-neutral-400'
            )}
          />
        </button>
      </div>
    )

    if (!label && !description) {
      return switchElement
    }

    return (
      <label
        htmlFor={id}
        className={cn(
          'inline-flex items-start gap-2.5 cursor-pointer select-none',
          disabled && 'opacity-50 pointer-events-none cursor-not-allowed'
        )}
      >
        <div className="shrink-0 -my-2.5 -ml-2.5">{switchElement}</div>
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

Switch.displayName = 'Switch'

