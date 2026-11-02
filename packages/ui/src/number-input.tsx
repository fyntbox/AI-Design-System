'use client'

import * as React from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { cn } from './utils'

export interface NumberInputProps {
  value: number | string
  onChange: (value: string) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  placeholder?: string
  disabled?: boolean
  className?: string
  id?: string
  size?: 'sm' | 'md'
}

export function NumberInput({
  value,
  onChange,
  min = 0,
  max = 99999,
  step = 1,
  unit = '',
  placeholder,
  disabled = false,
  className,
  id,
  size = 'md',
}: NumberInputProps) {
  // Parse numeric value and unit if string (e.g., "16px" -> 16, unit="px")
  const parseValue = (val: number | string): { num: number; detectedUnit: string } => {
    if (typeof val === 'number') return { num: val, detectedUnit: unit }
    const match = String(val).match(/^(-?\d+(?:\.\d+)?)(.*)$/)
    if (match && match[1] !== undefined) {
      return { num: parseFloat(match[1]), detectedUnit: unit || match[2] || '' }
    }
    return { num: 0, detectedUnit: unit }
  }

  const { num, detectedUnit } = parseValue(value)

  const handleIncrement = () => {
    if (disabled) return
    const next = Math.min(max, num + step)
    onChange(detectedUnit ? `${next}${detectedUnit}` : String(next))
  }

  const handleDecrement = () => {
    if (disabled) return
    const next = Math.max(min, num - step)
    onChange(detectedUnit ? `${next}${detectedUnit}` : String(next))
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      handleIncrement()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      handleDecrement()
    }
  }

  const heightClass = size === 'sm' ? 'h-7 text-xs' : 'h-8 text-xs'

  return (
    <div
      className={cn(
        'relative flex w-full items-center rounded-[2px] border border-[var(--border-default)] bg-[var(--surface-primary)] transition-all',
        'focus-within:border-[var(--action-primary)] focus-within:ring-1 focus-within:ring-[var(--action-primary)]',
        'hover:border-[var(--border-strong)]',
        disabled && 'opacity-50 cursor-not-allowed',
        heightClass,
        className
      )}
    >
      <input
        type="text"
        id={id}
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full flex-1 bg-transparent px-2.5 font-mono text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)]"
      />

      {/* Custom Incremental Arrows */}
      <div className="flex flex-col h-full w-5 border-l border-[var(--border-default)] shrink-0 divide-y divide-[var(--border-default)]">
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled || num >= max}
          onClick={handleIncrement}
          aria-label="Increment"
          className="flex flex-1 items-center justify-center bg-[var(--surface-primary)] hover:bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronUp size={10} strokeWidth={2.5} />
        </button>
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled || num <= min}
          onClick={handleDecrement}
          aria-label="Decrement"
          className="flex flex-1 items-center justify-center bg-[var(--surface-primary)] hover:bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
        >
          <ChevronDown size={10} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  )
}

