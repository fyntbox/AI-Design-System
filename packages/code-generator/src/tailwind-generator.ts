import type { DesignSystemSpecification } from '@ds-os/design-core'

/**
 * Generates Tailwind CSS v4 theme CSS configuration using `@theme inline`.
 * Per PRD §10.2.
 */
export function generateTailwindV4Theme(spec: DesignSystemSpecification): string {
  const lines: string[] = []

  lines.push('/* Tailwind CSS v4 CSS-First Theme Configuration */')
  lines.push('@import "tailwindcss";\n')
  lines.push('@theme inline {')
  lines.push('  --color-primary: var(--action-primary);')
  lines.push('  --color-background: var(--background);')
  lines.push('  --color-foreground: var(--foreground);')
  lines.push('  --color-surface-primary: var(--surface-primary);')
  lines.push('  --color-surface-secondary: var(--surface-secondary);')
  lines.push('  --color-border: var(--border-default);')
  lines.push('')
  lines.push('  --font-sans: var(--font-family-primary);')

  const radiusMap = (spec.foundations.spacing as any)?.radius || (spec.foundations as any)?.radius
  if (radiusMap) {
    lines.push('')
    for (const key of Object.keys(radiusMap)) {
      lines.push(`  --radius-${key}: var(--radius-${key});`)
    }
  }

  lines.push('}\n')

  return lines.join('\n')
}

