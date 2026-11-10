'use client'

import * as React from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from './utils'

interface AccordionContextValue {
  expandedItems: string[]
  toggleItem: (value: string) => void
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null)

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: 'single' | 'multiple'
  defaultValue?: string | string[]
  value?: string | string[]
  onValueChange?: (value: any) => void
}

export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  (
    {
      type = 'single',
      defaultValue,
      value: controlledValue,
      onValueChange,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const [uncontrolledItems, setUncontrolledItems] = React.useState<string[]>(() => {
      if (!defaultValue) return []
      return Array.isArray(defaultValue) ? defaultValue : [defaultValue]
    })

    const isControlled = controlledValue !== undefined
    const expandedItems = isControlled
      ? Array.isArray(controlledValue)
        ? controlledValue
        : controlledValue
        ? [controlledValue]
        : []
      : uncontrolledItems

    const toggleItem = (val: string) => {
      let next: string[]
      if (type === 'single') {
        next = expandedItems.includes(val) ? [] : [val]
      } else {
        next = expandedItems.includes(val)
          ? expandedItems.filter((i) => i !== val)
          : [...expandedItems, val]
      }

      if (!isControlled) {
        setUncontrolledItems(next)
      }
      onValueChange?.(type === 'single' ? next[0] || '' : next)
    }

    return (
      <AccordionContext.Provider value={{ expandedItems, toggleItem }}>
        <div
          ref={ref}
          className={cn('divide-y divide-[var(--border-default)] border-y border-[var(--border-default)]', className)}
          {...props}
        >
          {children}
        </div>
      </AccordionContext.Provider>
    )
  }
)
Accordion.displayName = 'Accordion'

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

export const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(
  ({ value, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        data-item-value={value}
        className={cn('py-1', className)}
        {...props}
      >
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child as React.ReactElement<any>, {
              'data-value': value,
            })
          }
          return child
        })}
      </div>
    )
  }
)
AccordionItem.displayName = 'AccordionItem'

export interface AccordionTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  'data-value'?: string
}

export const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  ({ 'data-value': value, className, children, ...props }, ref) => {
    const context = React.useContext(AccordionContext)
    if (!context) throw new Error('AccordionTrigger must be used within Accordion')

    const isExpanded = value ? context.expandedItems.includes(value) : false

    return (
      <button
        ref={ref}
        type="button"
        aria-expanded={isExpanded}
        onClick={() => value && context.toggleItem(value)}
        className={cn(
          'flex w-full items-center justify-between py-3 px-1 text-sm font-medium transition-all text-left text-[var(--text-primary)] hover:text-[var(--action-primary)] cursor-pointer select-none',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action-primary)] rounded-[var(--radius-sm,4px)]',
          className
        )}
        {...props}
      >
        <span>{children}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 transition-transform duration-200 text-[var(--text-tertiary)]',
            isExpanded && 'rotate-180 text-[var(--action-primary)]'
          )}
        />
      </button>
    )
  }
)
AccordionTrigger.displayName = 'AccordionTrigger'

export interface AccordionContentProps extends React.HTMLAttributes<HTMLDivElement> {
  'data-value'?: string
}

export const AccordionContent = React.forwardRef<HTMLDivElement, AccordionContentProps>(
  ({ 'data-value': value, className, children, ...props }, ref) => {
    const context = React.useContext(AccordionContext)
    if (!context) throw new Error('AccordionContent must be used within Accordion')

    const isExpanded = value ? context.expandedItems.includes(value) : false

    if (!isExpanded) return null

    return (
      <div
        ref={ref}
        role="region"
        className={cn(
          'pb-3 pt-1 text-sm text-[var(--text-secondary)] leading-relaxed animate-in fade-in-0 duration-200',
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
AccordionContent.displayName = 'AccordionContent'

