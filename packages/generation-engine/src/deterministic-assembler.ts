import type {
  DesignSystemSpecification,
  RadiusPersonality,
  TypographyFoundations,
} from '@dso/schemas'
import { CANONICAL_COMPONENTS } from '@dso/component-engine'
import {
  createCanonicalSpecification,
  validateSpecification,
} from '@dso/design-system-core'

export interface AssemblerOptions {
  name: string
  description?: string
  brandHex?: string
  neutralHex?: string
  fontFamily?: string
  radiusPersonality?: RadiusPersonality
  typography?: Partial<TypographyFoundations>
  componentNames?: string[]
}

/**
 * Deterministically generates a full, schema-compliant Design System Specification
 * without external AI dependencies.
 */
export function assembleDeterministicSpecification(
  options: AssemblerOptions
): DesignSystemSpecification {
  const spec = createCanonicalSpecification({
    name: options.name,
    description: options.description || `Canonical design system for ${options.name}`,
    primaryHex: options.brandHex || '#635BFF',
    secondaryHex: options.neutralHex || '#64748B',
    fontFamily: options.fontFamily || options.typography?.fontFamilies?.primary || 'Inter',
    radiusPersonality: options.radiusPersonality || 'minimal',
  })

  // Filter components if specific component names were requested
  if (options.componentNames && options.componentNames.length > 0) {
    const selected = CANONICAL_COMPONENTS.filter((c) =>
      options.componentNames!.includes(c.name)
    )
    if (selected.length > 0) {
      spec.components = selected
    }
  }

  // Validate the canonical specification
  validateSpecification(spec)

  return spec
}
