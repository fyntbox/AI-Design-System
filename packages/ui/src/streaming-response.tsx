'use client'

import * as React from 'react'
import { Copy, Check } from 'lucide-react'
import { cn } from './utils'

export interface StreamingResponseProps extends React.HTMLAttributes<HTMLDivElement> {
  content: string
  isStreaming?: boolean
  showCopyButton?: boolean
}

export function StreamingResponse({
  content,
  isStreaming = false,
  showCopyButton = true,
  className,
  ...props
}: StreamingResponseProps) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className={cn(
        'group relative p-4 rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-xs',
        className
      )}
      {...props}
    >
      <div className="text-xs text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap font-mono">
        {content}
        {isStreaming && (
          <span className="inline-block h-3.5 w-1.5 ml-0.5 bg-[var(--action-primary)] animate-pulse align-middle" />
        )}
      </div>

      {showCopyButton && content && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copied' : 'Copy response'}
          className="absolute top-3 right-3 flex items-center justify-center min-h-[32px] min-w-[32px] rounded-[var(--radius-sm,4px)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      )}
    </div>
  )
}

