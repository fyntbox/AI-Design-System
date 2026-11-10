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
    const spacingScale =
      (spec.foundations.spacing as any).scale ||
      (typeof spec.foundations.spacing === 'object' && !('base' in spec.foundations.spacing) ? spec.foundations.spacing : {})
    for (const [step, val] of Object.entries(spacingScale)) {
      if (typeof val === 'string' || typeof val === 'number') {
        spacingObj[step] = {
          $type: 'dimension',
          $value: val,
          $description: `Spacing scale ${step}`,
        }
      }
    }
    root['spacing'] = spacingObj

    const radiusObj: Record<string, unknown> = {}
    const radiusScale =
      (spec.foundations.spacing as any).radius || (spec.foundations as any).radius || {}
    for (const [key, val] of Object.entries(radiusScale)) {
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
    const primaryFont =
      spec.foundations.typography.fontFamilies?.primary ||
      (spec.foundations.typography as any).primaryFont ||
      'Inter'
    typeObj['fontFamily'] = {
      primary: {
        $type: 'fontFamily',
        $value: primaryFont,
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
          $value:
            typeof spec.themes.light.surface === 'string'
              ? spec.themes.light.surface
              : spec.themes.light.surface?.primary || '#F8FAFC',
          $description: 'Primary container surface',
        },
        secondary: {
          $type: 'color',
          $value:
            typeof spec.themes.light.surface === 'string'
              ? spec.themes.light.surface
              : spec.themes.light.surface?.secondary || '#F1F5F9',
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

