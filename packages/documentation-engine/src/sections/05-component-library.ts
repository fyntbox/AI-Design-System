import type { DesignSystemSpecification } from '@dso/schemas'
import { toKebabCase } from '@dso/design-system-core'

export function generateComponentLibrarySection(spec: DesignSystemSpecification): string {
  const lines: string[] = []
  const components = spec.components || []

  lines.push(`# 05. Component Library Overview\n`)
  lines.push(`${spec.name} includes ${components.length} canonical components spanning the 10 core architectural categories.\n`)
  lines.push(`All components are engineered with single canonical \`md\` sizing, strict 4-way padding, touch hit envelopes ≥ 44px (WCAG 2.5.5), and 100% semantic token exclusivity.\n`)

  lines.push('| Category | Component | Variants | Canonical Scale | Code Connect |')
  lines.push('|---|---|---|---|---|')

  for (const comp of components) {
    const kebab = toKebabCase(comp.name)
    const variantsList = (comp.variants || []).join(', ')
    lines.push(
      `| **${comp.category.toUpperCase()}** | \`${comp.name}\` | \`${variantsList}\` | \`md\` (Canonical) | \`${kebab}.figma.tsx\` |`
    )
  }

  lines.push('')
  lines.push('Refer to **Section 06. Component Specifications** or individual component specimens for complete 4-way padding, dimensions, and accessibility contracts.\n')

  return lines.join('\n')
}

