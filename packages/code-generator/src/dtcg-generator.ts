import type { DesignSystemSpecification } from '@ds-os/design-core'

/**
 * Generates W3C DTCG-compliant design token JSON.
 * Per PRD §5.3: "Use the W3C Design Tokens Community Group format."
 */
export function generateDtcgTokens(spec: DesignSystemSpecification): Record<string, unknown> {
  const root: Record<string, unknown> = {}

  // 1. Spacing tokens
  if (spec.foundations?.spacing) {
    const spacingObj: Record<string, unknown> = {}
    for (const [step, val] of Object.entries(spec.foundations.spacing.scale)) {
      spacingObj[step] = {
        $type: 'dimension',
        $value: val,
        $description: `Spacing scale ${step}`,
      }
    }
    root['spacing'] = spacingObj

    const radiusObj: Record<string, unknown> = {}
    for (const [key, val] of Object.entries(spec.foundations.spacing.radius)) {
      if (val) {
        radiusObj[key] = {
          $type: 'dimension',
          $value: val,
          $description: `Border radius ${key}`,
        }
      }
    }
    root['radius'] = radiusObj
  }

  // 2. Typography tokens
  if (spec.foundations?.typography) {
    const typeObj: Record<string, unknown> = {}
    typeObj['fontFamily'] = {
      primary: {
        $type: 'fontFamily',
        $value: spec.foundations.typography.fontFamilies.primary,
      },
    }
    root['typography'] = typeObj
  }

  // 3. Color tokens (Semantic - Light)
  if (spec.themes?.light) {
    root['color'] = {
      background: {
        default: {
          $type: 'color',
          $value: spec.themes.light.background.default,
          $description: 'Default page background',
        },
      },
      text: {
        primary: {
          $type: 'color',
          $value: spec.themes.light.text.primary,
          $description: 'Primary text color',
        },
        secondary: {
          $type: 'color',
          $value: spec.themes.light.text.secondary,
          $description: 'Secondary text color',
        },
      },
      surface: {
        primary: {
          $type: 'color',
          $value: spec.themes.light.surface.primary,
          $description: 'Primary container surface',
        },
        secondary: {
          $type: 'color',
          $value: spec.themes.light.surface.secondary,
          $description: 'Secondary container surface',
        },
      },
      border: {
        default: {
          $type: 'color',
          $value: spec.themes.light.border.default,
          $description: 'Default border color',
        },
      },
      action: {
        primary: {
          $type: 'color',
          $value: spec.themes.light.action.primary,
          $description: 'Primary action color',
        },
        primaryHover: {
          $type: 'color',
          $value: spec.themes.light.action.primaryHover,
          $description: 'Primary action hover state',
        },
        primaryForeground: {
          $type: 'color',
          $value: spec.themes.light.action.primaryForeground,
          $description: 'Text color on primary action',
        },
      },
    }
  }

  return root
}

