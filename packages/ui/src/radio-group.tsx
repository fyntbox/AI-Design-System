'use client'

import * as React from 'react'
import { cn } from './utils'

interface RadioGroupContextValue {
  value?: string
  onChange?: (value: string) => void
  name?: string
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'pill'
}

const RadioGroupContext = React.createContext<RadioGroupContextValue>({})

export interface RadioGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  name?: string
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'pill'
  orientation?: 'horizontal' | 'vertical'
}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      value: controlledValue,
      defaultValue,
      onValueChange,
      name,
      disabled = false,
      size = 'md',
      variant = 'default',
      orientation = 'vertical',
      className,
      children,
      ...props
    },
    ref
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue)
    const isControlled = controlledValue !== undefined
    const value = isControlled ? controlledValue : uncontrolledValue

    const handleChange = (nextValue: string) => {
      if (disabled) return
      if (!isControlled) {
        setUncontrolledValue(nextValue)
      }
      onValueChange?.(nextValue)
    }

    return (
      <RadioGroupContext.Provider
        value={{
          value,
          onChange: handleChange,
          name,
          disabled,
          size,
          variant,
        }}
      >
        <div
          ref={ref}
          role="radiogroup"
          aria-orientation={orientation}
          aria-disabled={disabled || undefined}
          className={cn(
            'flex gap-2',
            orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap items-center',
            className
          )}
          {...props}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    )
  }
)
RadioGroup.displayName = 'RadioGroup'

export interface RadioGroupItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  value: string
  label?: React.ReactNode
  description?: React.ReactNode
}

export const RadioGroupItem = React.forwardRef<HTMLButtonElement, RadioGroupItemProps>(
  ({ value, label, description, disabled: itemDisabled, className, id: customId, ...props }, ref) => {
    const context = React.useContext(RadioGroupContext)
    const generatedId = React.useId()
    const id = customId || generatedId

    const isSelected = context.value === value
    const disabled = Boolean(itemDisabled || context.disabled)
    const size = context.size || 'md'
    const variant = context.variant || 'default'

    const outerSizes: Record<string, string> = {
      sm: 'h-3.5 w-3.5',
      md: 'h-4.5 w-4.5',
      lg: 'h-5 w-5',
    }

    const dotSizes: Record<string, string> = {
      sm: 'h-1.5 w-1.5',
      md: 'h-2 w-2',
      lg: 'h-2.5 w-2.5',
    }

    const handleClick = () => {
      if (disabled) return
      context.onChange?.(value)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        handleClick()
      }
      props.onKeyDown?.(e)
    }

    if (variant === 'pill') {
      return (
        <button
          ref={ref}
          type="button"
          role="radio"
          id={id}
          aria-checked={isSelected}
          aria-disabled={disabled || undefined}
          disabled={disabled}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          className={cn(
            'inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-full border text-xs font-medium transition-all cursor-pointer select-none',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action-primary)] focus-visible:ring-offset-2',
            isSelected
              ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] border-[var(--action-primary)] font-semibold shadow-2xs'
              : 'bg-[var(--surface-primary)] border-[var(--border-default)] hover:border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
            disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
            className
          )}
          {...props}
        >
          {label || value}
        </button>
      )
    }

    const radioElement = (
      <div className="relative flex items-center justify-center min-h-[44px] min-w-[44px]">
        <button
          ref={ref}
          type="button"
          role="radio"
          id={id}
          aria-checked={isSelected}
          aria-disabled={disabled || undefined}
          disabled={disabled}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          className={cn(
            'inline-flex items-center justify-center rounded-full transition-colors cursor-pointer select-none border',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action-primary)] focus-visible:ring-offset-2',
            outerSizes[size] || outerSizes.md,
            isSelected
              ? 'border-[var(--action-primary)] bg-[var(--surface-primary)]'
              : 'border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--surface-primary)]',
            disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
            className
          )}
          {...props}
        >
          {isSelected && (
            <span
              className={cn(
                'rounded-full bg-[var(--action-primary)] transition-transform animate-in zoom-in-50',
                dotSizes[size] || dotSizes.md
              )}
            />
          )}
        </button>
      </div>
    )

    if (!label && !description) {
      return radioElement
    }

    return (
      <label
        htmlFor={id}
        className={cn(
          'inline-flex items-start gap-2.5 cursor-pointer select-none',
          disabled && 'opacity-50 pointer-events-none cursor-not-allowed'
        )}
      >
        <div className="shrink-0 -my-2.5 -ml-2.5">{radioElement}</div>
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
RadioGroupItem.displayName = 'RadioGroupItem'

