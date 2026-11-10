'use client'

import * as React from 'react'
import { cn } from './utils'

interface TabsContextValue {
  value: string
  onValueChange: (val: string) => void
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

export interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultValue?: string
  value?: string
  onValueChange?: (val: string) => void
  children?: React.ReactNode
}

export function Tabs({ defaultValue, value, onValueChange, className, children, ...props }: TabsProps) {
  const [activeTab, setActiveTab] = React.useState(value ?? defaultValue ?? '')

  const currentTab = value !== undefined ? value : activeTab

  const handleTabChange = (val: string) => {
    setActiveTab(val)
    onValueChange?.(val)
  }

  return (
    <TabsContext.Provider value={{ value: currentTab, onValueChange: handleTabChange }}>
      <div className={cn('w-full space-y-3', className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'line' | 'pill'
}

export function TabsList({ className, variant = 'line', children, ...props }: TabsListProps) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center gap-1 text-xs',
        variant === 'pill'
          ? 'rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-1'
          : ' w-full',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
}

export function TabsTrigger({ className, value, children, ...props }: TabsTriggerProps) {
  const ctx = React.useContext(TabsContext)
  if (!ctx) throw new Error('TabsTrigger must be used within Tabs')

  const isSelected = ctx.value === value

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isSelected}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-[var(--radius-sm,6px)] px-3 py-1.5 text-xs font-medium transition-all cursor-pointer focus:outline-none focus-visible:border-[var(--action-primary)]',
        isSelected
          ? 'bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-2xs font-semibold'
          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

export function TabsContent({ className, value, children, ...props }: TabsContentProps) {
  const ctx = React.useContext(TabsContext)
  if (!ctx) throw new Error('TabsContent must be used within Tabs')

  if (ctx.value !== value) return null

  return (
    <div
      role="tabpanel"
      tabIndex={0}
      className={cn('focus:outline-none focus-visible:outline-none', className)}
      {...props}
    >
      {children}
    </div>
  )
}
