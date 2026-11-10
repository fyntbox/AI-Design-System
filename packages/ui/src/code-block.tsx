'use client'

import * as React from 'react'
import { Copy, Check } from 'lucide-react'
import { cn } from './utils'

export interface CodeBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  code: string
  language?: string
  showCopyButton?: boolean
}

export function CodeBlock({
  className,
  code,
  language = 'tsx',
  showCopyButton = true,
  ...props
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback
    }
  }

  return (
    <div
      className={cn(
        'relative rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-secondary)] text-left font-mono text-xs overflow-hidden',
        className
      )}
      {...props}
    >
      {showCopyButton && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          className="absolute right-3 top-3 flex items-center gap-1 rounded-[var(--radius-sm,4px)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-2 py-1 text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check size={11} className="text-emerald-500" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={11} />
              <span>Copy</span>
            </>
          )}
        </button>
      )}

      <pre className="overflow-x-auto p-4 text-[var(--text-primary)] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  )
}
