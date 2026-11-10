'use client'

import * as React from 'react'
import { Copy, Check } from 'lucide-react'
import { cn } from './utils'

export interface CopyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
  label?: string
}

export function CopyButton({ className, value, label, ...props }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copy to clipboard"
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-sm,6px)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer select-none',
        className
      )}
      {...props}
    >
      {copied ? (
        <>
          <Check size={12} className="text-emerald-500" />
          <span>{label ? 'Copied' : null}</span>
        </>
      ) : (
        <>
          <Copy size={12} />
          <span>{label}</span>
        </>
      )}
    </button>
  )
}
