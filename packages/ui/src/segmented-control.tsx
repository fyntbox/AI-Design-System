'use client'

import * as React from 'react'
import { cn } from './utils'

export interface SegmentedControlOption {
  label?: string
  value: string
  icon?: React.ReactNode
}

export interface SegmentedControlProps {
  options?: SegmentedControlOption[]
  value?: string
  onChange?: (value: string) => void
  variant?: 'both' | 'label' | 'icons'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  className?: string
}

export function SegmentedControl({
  options: userOptions,
  value: controlledValue,
  onChange,
  variant,
  size = 'md',
  disabled = false,
  className,
}: SegmentedControlProps) {
  const [internalValue, setInternalValue] = React.useState('opt1')
  const value = controlledValue !== undefined ? controlledValue : internalValue

  const defaultOptions: SegmentedControlOption[] = React.useMemo(() => {
    if (variant === 'icons') {
      return [
        { value: 'opt1', icon: <span className="text-xs">✓</span> },
        { value: 'opt2', icon: <span className="text-xs">⊞</span> },
        { value: 'opt3', icon: <span className="text-xs">≡</span> },
      ]
    }
    if (variant === 'label') {
      return [
        { value: 'opt1', label: 'Selected' },
        { value: 'opt2', label: 'Enabled' },
        { value: 'opt3', label: 'Enabled' },
      ]
    }
    return [
      { value: 'opt1', label: 'Selected', icon: <span className="text-xs font-bold">✓</span> },
      { value: 'opt2', label: 'Enabled' },
      { value: 'opt3', label: 'Enabled' },
    ]
  }, [variant])

  const options = userOptions || defaultOptions

  const handleSelect = (val: string) => {
    if (disabled) return
    if (controlledValue === undefined) {
      setInternalValue(val)
    }
    onChange?.(val)
  }

  const sizeStyles = {
    sm: 'p-0.5 text-xs rounded-full',
    md: 'p-1 text-xs rounded-full',
    lg: 'p-1 text-sm rounded-full',
  }

  const itemHeights = {
    sm: 'min-h-[30px] py-1 px-3 rounded-full',
    md: 'min-h-[36px] py-1.5 px-4 rounded-full',
    lg: 'min-h-[40px] py-2 px-5 rounded-full',
  }

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={cn(
        'inline-flex items-center rounded-full bg-[var(--surface-secondary)] border border-[var(--border-default)] select-none',
        sizeStyles[size],
        disabled && 'opacity-50 pointer-events-none',
        className
      )}
    >
      {options.map((opt, idx) => {
        const isSelected = opt.value === value

        return (
          <button
            key={opt.value + idx}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => handleSelect(opt.value)}
            className={cn(
              'flex items-center justify-center gap-2 font-medium transition-all cursor-pointer flex-1 whitespace-nowrap',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action-primary)]',
              itemHeights[size],
              idx > 0 && !isSelected && options[idx - 1]?.value !== value && 'border-l border-[var(--border-default)] rounded-l-none',
              isSelected
                ? 'bg-[var(--action-primary-subtle,var(--surface-primary))] text-[var(--action-primary,var(--text-primary))] font-semibold shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            {opt.icon && <span className="h-4 w-4 shrink-0 flex items-center justify-center">{opt.icon}</span>}
            {opt.label && <span className="whitespace-nowrap">{opt.label}</span>}
          </button>
        )
      })}
    </div>
  )
}

