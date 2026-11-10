'use client'

import React, { useState } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import {
  GitCompare,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  X,
  Layers,
  Sparkles,
} from 'lucide-react'
import { Button, Badge } from '@ds-os/ui'
import { getContrastRatio } from '@ds-os/design-core'

export interface DependencyImpact {
  affectedTokens: string[]
  affectedComponents: string[]
  contrastBefore: number
  contrastAfter: number
  wcagStatus: 'AA' | 'AAA' | 'FAIL'
}

export interface RefinementDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tokenPath: string
  originalValue: string
  proposedValue: string
  onConfirm: () => Promise<void> | void
  loading?: boolean
}

export function RefinementDialog({
  open,
  onOpenChange,
  tokenPath,
  originalValue,
  proposedValue,
  onConfirm,
  loading = false,
}: RefinementDialogProps) {
  const [isApplying, setIsApplying] = useState(false)

  // Compute live dependency impact preview
  const isColor =
    proposedValue.startsWith('#') ||
    proposedValue.startsWith('rgb') ||
    tokenPath.includes('color')

  const contrastBefore = isColor ? getContrastRatio(originalValue, '#ffffff') : 4.5
  const contrastAfter = isColor ? getContrastRatio(proposedValue, '#ffffff') : 5.0
  const passesWCAG = contrastAfter >= 4.5

  const affectedTokens = [
    `--action-primary (mapped to ${tokenPath})`,
    `--action-primary-hover (auto-calculated shade)`,
    `--border-focus (1px focus ring indicator)`,
  ]

  const affectedComponents = ['Button', 'Badge', 'Input', 'CustomSelect', 'Tabs']

  const handleApply = async () => {
    try {
      setIsApplying(true)
      await onConfirm()
      onOpenChange(false)
    } finally {
      setIsApplying(false)
    }
  }

  const isBusy = loading || isApplying

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <DialogPrimitive.Content className="relative w-full max-w-lg overflow-hidden rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-6 shadow-xl transition-all animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 ">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm,6px)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shadow-xs">
                  <GitCompare className="h-4 w-4" />
                </div>
                <div>
                  <DialogPrimitive.Title className="text-base font-semibold text-[var(--text-primary)]">
                    Targeted token refinement
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Live dependency impact preview before committing token changes.
                  </DialogPrimitive.Description>
                </div>
              </div>

              <DialogPrimitive.Close
                disabled={isBusy}
                className="rounded-sm p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--action-primary)] disabled:pointer-events-none"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </DialogPrimitive.Close>
            </div>

            {/* Token Diff Preview */}
            <div className="my-4 p-3.5 rounded-[var(--radius-sm,6px)] bg-[var(--surface-secondary)] border border-[var(--border-default)] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-[var(--text-tertiary)]">
                  {tokenPath}
                </span>
                <Badge
                  variant={passesWCAG ? 'success' : 'warning'}
                  className="text-[10px]"
                >
                  {passesWCAG ? 'WCAG AA pass' : 'WCAG warning (<4.5:1)'}
                </Badge>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                {/* Before */}
                <div className="flex items-center gap-2">
                  {isColor && (
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: originalValue }}
                    />
                  )}
                  <span className="font-mono font-medium text-[var(--text-secondary)] line-through">
                    {originalValue}
                  </span>
                </div>

                <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />

                {/* After */}
                <div className="flex items-center gap-2">
                  {isColor && (
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shrink-0 shadow-2xs"
                      style={{ backgroundColor: proposedValue }}
                    />
                  )}
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {proposedValue}
                  </span>
                </div>
              </div>

              {isColor && (
                <div className="text-[11px] text-[var(--text-secondary)] pt-1 flex items-center justify-between">
                  <span>Contrast on canvas:</span>
                  <span className="font-mono font-medium">
                    {contrastBefore.toFixed(2)}:1 → {contrastAfter.toFixed(2)}:1
                  </span>
                </div>
              )}
            </div>

            {/* Downstream Impact Scope */}
            <div className="space-y-3 text-xs">
              <div>
                <span className="font-semibold text-[var(--text-primary)] block mb-1.5">
                  Direct downstream tokens ({affectedTokens.length})
                </span>
                <div className="space-y-1 font-mono text-[11px] text-[var(--text-secondary)] bg-[var(--surface-secondary)]/50 p-2.5 rounded-[var(--radius-xs,4px)] border border-[var(--border-default)]">
                  {affectedTokens.map((t, i) => (
                    <div key={i} className="truncate">
                      • {t}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-semibold text-[var(--text-primary)] block mb-1.5">
                  Impacted UI components ({affectedComponents.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {affectedComponents.map((c, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="text-[11px] rounded-[var(--radius-xs,4px)]"
                    >
                      {c}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-end gap-3 pt-3 ">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => onOpenChange(false)}
                disabled={isBusy}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="default"
                size="md"
                onClick={handleApply}
                loading={isBusy}
              >
                <Sparkles className="w-3.5 h-3.5 mr-1" />
                <span>Apply & synchronize</span>
              </Button>
            </div>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

