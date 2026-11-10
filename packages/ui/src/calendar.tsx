'use client'

import * as React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from './utils'

export interface CalendarProps {
  selected?: Date
  onSelect?: (date: Date) => void
  className?: string
}

export function Calendar({ selected, onSelect, className }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState(new Date())

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDayIndex = new Date(year, month, 1).getDay()

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ]

  const prevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1))
  }

  const isToday = (day: number) => {
    const today = new Date()
    return (
      today.getFullYear() === year &&
      today.getMonth() === month &&
      today.getDate() === day
    )
  }

  const isSelected = (day: number) => {
    if (!selected) return false
    return (
      selected.getFullYear() === year &&
      selected.getMonth() === month &&
      selected.getDate() === day
    )
  }

  return (
    <div
      className={cn(
        'w-full max-w-[320px] rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4 shadow-xs select-none',
        className
      )}
    >
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold text-[var(--text-primary)]">
          {monthNames[month]} {year}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="flex items-center justify-center min-h-[36px] min-w-[36px] rounded-[var(--radius-sm,4px)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="flex items-center justify-center min-h-[36px] min-w-[36px] rounded-[var(--radius-sm,4px)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <span key={d} className="text-[11px] font-semibold text-[var(--text-tertiary)] uppercase">
            {d}
          </span>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: firstDayIndex }).map((_, i) => (
          <div key={`empty-${i}`} className="h-8" />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const selectedDay = isSelected(day)
          const today = isToday(day)

          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelect?.(new Date(year, month, day))}
              className={cn(
                'flex items-center justify-center h-8 w-8 mx-auto rounded-[var(--radius-sm,4px)] text-xs font-medium transition-colors cursor-pointer',
                selectedDay
                  ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] font-semibold shadow-2xs'
                  : today
                  ? 'border border-[var(--action-primary)] text-[var(--action-primary)] font-bold'
                  : 'text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]'
              )}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}

