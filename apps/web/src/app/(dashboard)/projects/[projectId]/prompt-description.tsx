'use client'

import { useState, useEffect } from 'react'
import { Sparkles, Copy, Check, X, FileText } from 'lucide-react'

export interface PromptDescriptionProps {
  description: string
}

export function PromptDescription({ description }: PromptDescriptionProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  // Handle ESC key to dismiss
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const handleCopy = () => {
    navigator.clipboard?.writeText(description).catch(() => { })
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isLong = description.length > 120

  return (
    <>
      <div className="mt-1 text-xs text-[var(--text-secondary)] max-w-2xl">
        <p className={isLong ? 'line-clamp-2' : ''}>
          {description}
        </p>
        {isLong && (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="mt-1 font-semibold text-[var(--text-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>... more</span>
          </button>
        )}
      </div>

      {/* Modal Popup */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsOpen(false)
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full max-w-2xl rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between  px-5 py-4 bg-[var(--surface-secondary)]/50">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500/10 text-amber-500">
                  <Sparkles size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                    <span>Design System Prompt</span>
                    <span className="text-[10px] font-mono font-normal rounded bg-[var(--surface-tertiary)] px-1.5 py-0.5 text-[var(--text-secondary)]">
                      {description.length} chars
                    </span>
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-default)] bg-[var(--surface-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer shadow-2xs"
                  title="Copy full prompt to clipboard"
                >
                  {copied ? (
                    <>
                      <Check size={13} className="text-emerald-500" />
                      <span className="text-emerald-600 font-semibold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} className="text-[var(--text-secondary)]" />
                      <span>Copy Prompt</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-md p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] transition-colors cursor-pointer"
                  title="Close modal"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Prompt Body */}
            <div className="p-5 space-y-3">
              <div className="max-h-[55vh] overflow-y-auto rounded-lg border border-[var(--border-default)] bg-[var(--surface-secondary)]/60 p-4 font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed select-text">
                {description}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between  px-5 py-3 bg-[var(--surface-secondary)]/30 text-xs">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)]">
                <FileText size={13} />
                <span>Original prompt submitted to AI pipeline</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-md bg-[var(--action-primary)] px-4 py-1.5 text-xs font-semibold text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

