import type { ComponentSpecification } from '@dso/schemas'
import { normalizeComponentPadding } from '@dso/design-system-core'

/**
 * Generates clean, deterministic ASCII anatomy diagrams suitable for
 * GitHub markdown viewing, terminal inspection, and plain text viewers.
 */
export function generateComponentAnatomyAscii(
  comp: ComponentSpecification,
  sizeKey = 'md'
): string {
  const dim = comp.dimensions?.[sizeKey] || comp.dimensions?.['md'] || Object.values(comp.dimensions || {})[0]
  const padding = normalizeComponentPadding(dim)

  const height = String(dim?.height || '40px')
  const iconGap = String(dim?.iconGap || '8px')
  const iconSize = String((dim as any)?.iconSize || comp.icon?.size || '16px')

  const topPad = `${padding.top}px`
  const rightPad = `${padding.right}px`
  const bottomPad = `${padding.bottom}px`
  const leftPad = `${padding.left}px`

  const hasIcon = comp.anatomy?.leadingElement || comp.anatomy?.icon || comp.icon?.leading !== false

  const lines: string[] = []
  lines.push('```text')
  lines.push(`+-------------------------------------------------------------+`)
  lines.push(`| Top Padding: ${topPad.padEnd(46)} |`)
  lines.push(`|  +-------------------------------------------------------+  |`)
  if (hasIcon) {
    lines.push(`|  | [Icon: ${iconSize}] <--${iconGap} gap--> [${comp.name} Label]       |  |`)
  } else {
    lines.push(`|  | [${comp.name} Label Content]                                 |  |`)
  }
  lines.push(`|  +-------------------------------------------------------+  |`)
  lines.push(`| Bottom Padding: ${bottomPad.padEnd(43)} |`)
  lines.push(`+-------------------------------------------------------------+`)
  lines.push(`  ^ Left: ${leftPad.padEnd(10)}              Total Height: ${height.padEnd(8)} ^ Right: ${rightPad}`)
  lines.push('```')

  return lines.join('\n')
}
