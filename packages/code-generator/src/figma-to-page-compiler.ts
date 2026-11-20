/**
 * Reverse Figma-to-React Page Compiler (Blueprint 2 Part 5)
 * Recursively converts extracted Figma canvas node trees into production Next.js 15 / React 19 page.tsx code.
 */

export interface FigmaNodePayload {
  id: string
  name: string
  type: string
  layoutMode?: 'NONE' | 'HORIZONTAL' | 'VERTICAL'
  primaryAxisAlignItems?: string
  counterAxisAlignItems?: string
  itemSpacing?: number
  paddingTop?: number
  paddingRight?: number
  paddingBottom?: number
  paddingLeft?: number
  width?: number
  height?: number
  fills?: Array<{
    type: string
    color?: { r: number; g: number; b: number }
    opacity?: number
    visible?: boolean
  }>
  characters?: string
  children?: FigmaNodePayload[]
  componentId?: string
}

export interface FigmaToPageCompilerResult {
  code: string
  componentsUsed: string[]
  stats: {
    totalNodes: number
    containers: number
    textNodes: number
    canonicalComponents: number
  }
}

/**
 * Snaps numeric spacing values to the authoritative 4px baseline scale
 */
function snapTo4px(val: number | undefined): number {
  if (val === undefined || isNaN(val) || val <= 0) return 0
  return Math.round(val / 4) * 4
}

/**
 * Checks if a Figma node represents a canonical ADS component
 */
function identifyCanonicalComponent(node: FigmaNodePayload): string | null {
  const name = node.name.toLowerCase()
  if (name.includes('button')) return 'Button'
  if (name.includes('badge')) return 'Badge'
  if (name.includes('card')) return 'Card'
  if (name.includes('input')) return 'Input'
  if (name.includes('avatar')) return 'Avatar'
  if (name.includes('dialog') || name.includes('modal')) return 'Dialog'
  if (name.includes('alert')) return 'Alert'
  if (name.includes('switch')) return 'Switch'
  if (name.includes('checkbox')) return 'Checkbox'
  return null
}

/**
 * Compiles a single Figma node recursively into JSX
 */
function compileNodeToJsx(
  node: FigmaNodePayload,
  indent = 6,
  componentsUsed: Set<string>,
  stats: { totalNodes: number; containers: number; textNodes: number; canonicalComponents: number }
): string {
  stats.totalNodes++
  const spaces = ' '.repeat(indent)

  // 1. Check for Canonical Component mapping
  const canonicalName = identifyCanonicalComponent(node)
  if (canonicalName) {
    componentsUsed.add(canonicalName)
    stats.canonicalComponents++

    const label = node.characters || node.name || canonicalName
    if (canonicalName === 'Button') {
      return `${spaces}<Button>${label}</Button>`
    }
    if (canonicalName === 'Badge') {
      return `${spaces}<Badge>${label}</Badge>`
    }
    if (canonicalName === 'Input') {
      return `${spaces}<Input placeholder="${label}" />`
    }
  }

  // 2. Text Nodes
  if (node.type === 'TEXT') {
    stats.textNodes++
    const text = (node.characters || '').trim() || 'Text'
    return `${spaces}<p className="text-[var(--text-primary)] text-sm">${text}</p>`
  }

  // 3. Container / Frame Nodes (Auto-Layout)
  stats.containers++
  const classes: string[] = []

  if (node.layoutMode === 'HORIZONTAL') {
    classes.push('flex flex-row')
  } else if (node.layoutMode === 'VERTICAL') {
    classes.push('flex flex-col')
  }

  const gap = snapTo4px(node.itemSpacing)
  if (gap > 0) classes.push(`gap-[${gap}px]`)

  const pt = snapTo4px(node.paddingTop)
  const pr = snapTo4px(node.paddingRight)
  const pb = snapTo4px(node.paddingBottom)
  const pl = snapTo4px(node.paddingLeft)

  if (pt > 0 || pr > 0 || pb > 0 || pl > 0) {
    if (pt === pr && pr === pb && pb === pl) {
      classes.push(`p-[${pt}px]`)
    } else {
      if (pt > 0) classes.push(`pt-[${pt}px]`)
      if (pr > 0) classes.push(`pr-[${pr}px]`)
      if (pb > 0) classes.push(`pb-[${pb}px]`)
      if (pl > 0) classes.push(`pl-[${pl}px]`)
    }
  }

  // Alignment
  if (node.primaryAxisAlignItems === 'CENTER') classes.push('justify-center')
  if (node.primaryAxisAlignItems === 'SPACE_BETWEEN') classes.push('justify-between')
  if (node.counterAxisAlignItems === 'CENTER') classes.push('items-center')

  // Background / Surface mapping (zero raw hex)
  if (node.fills && node.fills.length > 0 && node.fills[0]?.visible !== false) {
    classes.push('bg-[var(--surface-primary)] border border-[var(--border-default)] rounded-[var(--radius-lg,12px)]')
  }

  const classAttr = classes.length > 0 ? ` className="${classes.join(' ')}"` : ''

  if (!node.children || node.children.length === 0) {
    return `${spaces}<div${classAttr} />`
  }

  const childJsx = node.children
    .map((c) => compileNodeToJsx(c, indent + 2, componentsUsed, stats))
    .join('\n')

  return `${spaces}<div${classAttr}>\n${childJsx}\n${spaces}</div>`
}

/**
 * Compiles a root Figma node tree into a Next.js 15 page component
 */
export function compileFigmaTreeToReactPage(rootNode: FigmaNodePayload): FigmaToPageCompilerResult {
  const componentsUsed = new Set<string>()
  const stats = {
    totalNodes: 0,
    containers: 0,
    textNodes: 0,
    canonicalComponents: 0,
  }

  const bodyJsx = compileNodeToJsx(rootNode, 4, componentsUsed, stats)
  const sortedComponents = Array.from(componentsUsed).sort()

  const imports = sortedComponents.length > 0
    ? `import { ${sortedComponents.join(', ')} } from '@ds-os/ui';\n`
    : ''

  const code = `/**
 * Reverse Figma-to-React Page Component
 * Compiled from Figma Frame: "${rootNode.name}" (${rootNode.id})
 * Adheres strictly to 4px spatial baseline and semantic token bindings.
 * Auto-generated by ADS Figma-to-Page Compiler.
 */

'use client';

import * as React from 'react';
${imports}
export default function FigmaGeneratedPage() {
  return (
    <div className="w-full min-h-screen bg-[var(--surface-primary)] p-8">
${bodyJsx}
    </div>
  );
}
`

  return {
    code,
    componentsUsed: sortedComponents,
    stats,
  }
}
