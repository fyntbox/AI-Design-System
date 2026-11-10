import type { DesignSystemSpecification } from '@dso/schemas'
import { toKebabCase } from '@dso/design-system-core'
import { generateDetailedComponentDoc } from '../components/component-deep-doc'

export function generateComponentSpecificationsSection(spec: DesignSystemSpecification): string {
  const lines: string[] = []
  const components = spec.components || []

  lines.push(`# 06. Component Specifications\n`)
  lines.push(`Detailed technical specifications for every component, including exact 4-directional padding, dimensions, semantic token bindings, and accessibility contracts.\n`)

  for (const comp of components) {
    lines.push(`\n---\n`)
    lines.push(generateDetailedComponentDoc(comp, spec))
  }

  return lines.join('\n')
}

