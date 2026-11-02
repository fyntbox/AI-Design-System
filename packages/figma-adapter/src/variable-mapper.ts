import type { DesignSystemSpecification } from '@ds-os/design-core'
import { hexToRgb } from '@ds-os/design-core'

export interface FigmaColorValue {
  r: number // 0 to 1
  g: number // 0 to 1
  b: number // 0 to 1
  a?: number
}

export interface FigmaVariablePayload {
  name: string
  collectionName: string
  resolvedType: 'COLOR' | 'FLOAT' | 'STRING'
  value: FigmaColorValue | number | string
  description?: string
  scopes?: string[]
}

export interface FigmaCollectionPayload {
  name: string
  modes: string[]
  variables: FigmaVariablePayload[]
}

function hexToFigmaColor(hex: string): FigmaColorValue {
  const { r, g, b } = hexToRgb(hex)
  return {
    r: Math.round((r / 255) * 1000) / 1000,
    g: Math.round((g / 255) * 1000) / 1000,
    b: Math.round((b / 255) * 1000) / 1000,
  }
}

/**
 * Maps canonical design tokens to Figma variable collections.
 * Per PRD §11.4: Collections for Primitives, Semantic / Light, Semantic / Dark, Spacing.
 */
export function mapTokensToFigmaCollections(
  spec: DesignSystemSpecification
): FigmaCollectionPayload[] {
  const collections: FigmaCollectionPayload[] = []

  // 1. Spacing & Radius collection
  if (spec.foundations.spacing) {
    const spacingVars: FigmaVariablePayload[] = []

    for (const [key, val] of Object.entries(spec.foundations.spacing.scale)) {
      const num = parseInt(val.replace('px', ''), 10)
      if (!isNaN(num)) {
        spacingVars.push({
          name: `spacing/${key}`,
          collectionName: 'Spacing',
          resolvedType: 'FLOAT',
          value: num,
          description: `Spacing step ${key}`,
        })
      }
    }

    for (const [key, val] of Object.entries(spec.foundations.spacing.radius)) {
      if (val) {
        const num = parseInt(val.replace('px', ''), 10)
        if (!isNaN(num)) {
          spacingVars.push({
            name: `radius/${key}`,
            collectionName: 'Spacing',
            resolvedType: 'FLOAT',
            value: num,
            description: `Border radius ${key}`,
          })
        }
      }
    }

    collections.push({
      name: 'Spacing & Radius',
      modes: ['Value'],
      variables: spacingVars,
    })
  }

  // 2. Semantic Color collection with Light & Dark modes
  if (spec.themes) {
    const colorVars: FigmaVariablePayload[] = []

    // Light theme variables
    colorVars.push({
      name: 'background/default',
      collectionName: 'Semantic Colors',
      resolvedType: 'COLOR',
      value: hexToFigmaColor(spec.themes.light.background.default),
      description: 'Default page background',
    })

    colorVars.push({
      name: 'text/primary',
      collectionName: 'Semantic Colors',
      resolvedType: 'COLOR',
      value: hexToFigmaColor(spec.themes.light.text.primary),
      description: 'Primary body text',
    })

    colorVars.push({
      name: 'surface/primary',
      collectionName: 'Semantic Colors',
      resolvedType: 'COLOR',
      value: hexToFigmaColor(spec.themes.light.surface.primary),
      description: 'Primary container surface',
    })

    colorVars.push({
      name: 'border/default',
      collectionName: 'Semantic Colors',
      resolvedType: 'COLOR',
      value: hexToFigmaColor(spec.themes.light.border.default),
      description: 'Default structural border',
    })

    colorVars.push({
      name: 'action/primary',
      collectionName: 'Semantic Colors',
      resolvedType: 'COLOR',
      value: hexToFigmaColor(spec.themes.light.action.primary),
      description: 'Primary interactive action',
    })

    collections.push({
      name: 'Semantic Colors',
      modes: ['Light', 'Dark'],
      variables: colorVars,
    })
  }

  return collections
}

