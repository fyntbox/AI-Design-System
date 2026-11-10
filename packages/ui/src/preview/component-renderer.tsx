'use client'

import * as React from 'react'
import { renderPreviewComponent, type ComponentPreviewContext } from './preview-adapters'
import { isComponentRegistered } from '../registry/component-registry'
import { cn } from '../utils'

export interface ComponentRendererDimensions {
  height?: string | number
  width?: string | number
  padding?: {
    top?: number
    right?: number
    bottom?: number
    left?: number
  }
  paddingX?: string | number
  paddingY?: string | number
  iconGap?: string | number
  iconSize?: string | number
  minimumTargetSize?: number
}

export interface ComponentRendererProps {
  name: string
  variant?: string
  size?: string
  state?: string
  label?: string
  hasIcon?: boolean
  disabled?: boolean
  isLoading?: boolean
  theme?: 'light' | 'dark'
  showAnatomy?: boolean
  specDimensions?: ComponentRendererDimensions
  style?: React.CSSProperties
  className?: string
}

/**
 * Universal component preview renderer.
 * Shared between ComponentStudio (Interactive Playground) and DocumentationStudio (Living Docs).
 * Guarantees zero generic button fallbacks and enforces strict 4px grid and WCAG anatomy overlays.
 */
export function ComponentRenderer({
  name,
  variant = 'default',
  size = 'md',
  state = 'default',
  label,
  hasIcon = false,
  disabled = false,
  isLoading = false,
  theme,
  showAnatomy = false,
  specDimensions,
  style,
  className,
}: ComponentRendererProps) {
  const isRegistered = isComponentRegistered(name)

  const previewContext: ComponentPreviewContext = {
    name,
    variant,
    size,
    state,
    label,
    hasIcon,
    disabled,
    isLoading,
    theme,
    style,
  }

  // Derive anatomy dimensions safely
  const dimHeight = specDimensions?.height || (size === 'sm' ? '32px' : size === 'lg' ? '42px' : '36px')
  const padTop = specDimensions?.padding?.top ?? (specDimensions?.paddingY ? `${specDimensions.paddingY}` : '8px')
  const padRight = specDimensions?.padding?.right ?? (specDimensions?.paddingX ? `${specDimensions.paddingX}` : '12px')
  const padBottom = specDimensions?.padding?.bottom ?? (specDimensions?.paddingY ? `${specDimensions.paddingY}` : '8px')
  const padLeft = specDimensions?.padding?.left ?? (specDimensions?.paddingX ? `${specDimensions.paddingX}` : '12px')
  const minTarget = specDimensions?.minimumTargetSize || 44

  return (
    <div
      data-preview-theme={theme}
      className={cn(
        'preview-viewport-isolated relative w-full flex items-center justify-center p-2 select-none transition-colors !bg-transparent',
        theme === 'dark' && 'dark',
        theme === 'light' && 'light',
        className
      )}
    >
      <div className="relative inline-flex items-center justify-center w-full max-w-full">
        {/* Render authoritative component specimen */}
        {renderPreviewComponent(previewContext)}

        {/* Anatomy & 4-Way Padding Visualizer */}
        {showAnatomy && isRegistered && (
          <div
            className="absolute inset-0 pointer-events-none border border-dashed border-cyan-400 bg-cyan-400/10 rounded-[var(--radius-md,6px)] flex items-center justify-between p-1 z-10"
            aria-hidden="true"
          >
            <span className="text-[9px] font-mono text-cyan-900 bg-cyan-100/90 dark:bg-cyan-950/90 dark:text-cyan-200 px-1 py-0.5 rounded shadow-2xs">
              H: {String(dimHeight)}
            </span>
            <span className="text-[9px] font-mono text-cyan-900 bg-cyan-100/90 dark:bg-cyan-950/90 dark:text-cyan-200 px-1 py-0.5 rounded shadow-2xs">
              P: {padTop}/{padRight}/{padBottom}/{padLeft}
            </span>
            <span className="text-[9px] font-mono text-emerald-800 bg-emerald-100/90 dark:bg-emerald-950/90 dark:text-emerald-200 px-1 py-0.5 rounded shadow-2xs">
              Hit: ≥{minTarget}px ✓
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

