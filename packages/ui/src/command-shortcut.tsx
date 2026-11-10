import * as React from 'react'
import { cn } from './utils'

export interface CommandShortcutProps extends React.HTMLAttributes<HTMLElement> {}

export function CommandShortcut({ className, children, ...props }: CommandShortcutProps) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 select-none items-center gap-1 rounded border border-[var(--border-default)] bg-[var(--surface-secondary)] px-1.5 font-mono text-[10px] font-medium text-[var(--text-tertiary)] shadow-2xs',
        className
      )}
      {...props}
    >
      {children}
    </kbd>
  )
}

