'use client'

import * as React from 'react'
import { ChevronDown, Check, Search } from 'lucide-react'
import { cn } from './utils'

export interface SelectOption {
  value: string
  label: string
  description?: string
  icon?: React.ReactNode
}

export interface CustomSelectProps {
  value: string
  onChange: (value: string) => void
  options: (SelectOption | string)[]
  placeholder?: string
  className?: string
  disabled?: boolean
  size?: 'sm' | 'md'
  id?: string
  name?: string
  searchable?: boolean
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  className,
  disabled = false,
  size = 'md',
  id,
  name,
  searchable,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [focusedIndex, setFocusedIndex] = React.useState<number>(-1)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const searchInputRef = React.useRef<HTMLInputElement>(null)
  const listboxRef = React.useRef<HTMLDivElement>(null)

  // Normalize options to SelectOption[]
  const normalizedOptions: SelectOption[] = React.useMemo(() => {
    return options.map((opt) => {
      if (typeof opt === 'string') {
        return { value: opt, label: opt.charAt(0).toUpperCase() + opt.slice(1) }
      }
      return opt
    })
  }, [options])

  const isSearchEnabled =
    searchable !== undefined ? searchable : normalizedOptions.length > 8

  // Filter options based on search query
  const filteredOptions = React.useMemo(() => {
    if (!searchQuery.trim()) return normalizedOptions
    const q = searchQuery.toLowerCase().trim()
    return normalizedOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.description && opt.description.toLowerCase().includes(q))
    )
  }, [normalizedOptions, searchQuery])

  const selectedOption = normalizedOptions.find((opt) => opt.value === value)

  // Auto-focus search input when opening
  React.useEffect(() => {
    if (isOpen) {
      setSearchQuery('')
      const currentIndex = filteredOptions.findIndex((opt) => opt.value === value)
      setFocusedIndex(currentIndex >= 0 ? currentIndex : 0)
      if (isSearchEnabled) {
        setTimeout(() => searchInputRef.current?.focus(), 50)
      }
    } else {
      setFocusedIndex(-1)
    }
  }, [isOpen, isSearchEnabled, value])

  // Close on click outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        setIsOpen(true)
      }
      return
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault()
        setIsOpen(false)
        triggerRef.current?.focus()
        break
      case 'ArrowDown':
        e.preventDefault()
        setFocusedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setFocusedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        )
        break
      case 'Enter':
        e.preventDefault()
        if (focusedIndex >= 0 && focusedIndex < filteredOptions.length) {
          const targetOpt = filteredOptions[focusedIndex]
          if (targetOpt) {
            handleSelect(targetOpt.value)
          }
        }
        break
      case 'Tab':
        setIsOpen(false)
        break
    }
  }

  const handleSelect = (val: string) => {
    onChange(val)
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  const heightClass =
    size === 'sm' ? 'h-8 text-xs px-2.5' : 'h-9 text-xs sm:text-sm px-3'

  return (
    <div
      ref={containerRef}
      onKeyDown={handleKeyDown}
      className={cn('relative w-full select-none', className)}
    >
      {/* Hidden input for form compatibility */}
      {name && <input type="hidden" name={name} value={value} id={id} />}

      {/* Trigger Button with minimum 6px radius and accessible focus ring */}
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={cn(
          'flex w-full items-center justify-between rounded-[var(--radius-sm,6px)] border border-[var(--border-strong)] bg-[var(--surface-primary)] text-left text-[var(--text-primary)] transition-all cursor-pointer shadow-2xs',
          'hover:border-[var(--border-hover)]',
          'focus:outline-none focus-visible:outline-none focus-visible:border-[var(--action-primary)]',
          isOpen && 'border-[var(--action-primary)]',
          disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          heightClass
        )}
      >
        <span className="truncate font-medium">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          size={14}
          className={cn(
            'shrink-0 text-[var(--text-tertiary)] transition-transform duration-150',
            isOpen && 'rotate-180 text-[var(--text-primary)]'
          )}
        />
      </button>

      {/* Popover Menu with 8px radius */}
      {isOpen && (
        <div
          ref={listboxRef}
          role="listbox"
          tabIndex={-1}
          className="absolute z-50 mt-1 max-h-64 w-full overflow-hidden rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-lg text-xs focus:outline-none animate-in fade-in-0 zoom-in-95"
        >
          {isSearchEnabled && (
            <div className="p-1.5  bg-[var(--surface-secondary)]">
              <div className="relative flex items-center">
                <Search
                  size={13}
                  className="absolute left-2.5 text-[var(--text-tertiary)]"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search options..."
                  className="w-full rounded-[var(--radius-xs,4px)] border border-[var(--border-default)] bg-[var(--surface-primary)] pl-7 pr-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--action-primary)]"
                />
              </div>
            </div>
          )}

          <div className="max-h-52 overflow-y-auto p-1 space-y-0.5">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-3 text-center text-xs text-[var(--text-tertiary)]">
                No matching options found
              </div>
            ) : (
              filteredOptions.map((opt, index) => {
                const isSelected = opt.value === value
                const isFocused = index === focusedIndex

                return (
                  <div
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    onMouseEnter={() => setFocusedIndex(index)}
                    className={cn(
                      'flex items-center justify-between rounded-[var(--radius-xs,4px)] px-2.5 py-2 cursor-pointer transition-colors',
                      isSelected
                        ? 'bg-[var(--surface-secondary)] font-semibold text-[var(--text-primary)]'
                        : isFocused
                          ? 'bg-[var(--surface-tertiary)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    <div className="flex flex-col gap-0.5 truncate">
                      <div className="flex items-center gap-2 truncate">
                        {opt.icon && (
                          <span className="shrink-0">{opt.icon}</span>
                        )}
                        <span className="truncate">{opt.label}</span>
                      </div>
                      {opt.description && (
                        <span className="text-[11px] text-[var(--text-tertiary)] truncate">
                          {opt.description}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check
                        size={13}
                        className="shrink-0 text-[var(--action-primary)] ml-2"
                      />
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
