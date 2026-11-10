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
  valuesByMode?: Record<string, FigmaColorValue | number | string>
  description?: string
  scopes?: string[]
}

export interface FigmaCollectionPayload {
  name: string
  modes: string[]
  variables: FigmaVariablePayload[]
}

export function hexToFigmaColor(hex: string): FigmaColorValue {
  const { r, g, b } = hexToRgb(hex)
  return {
    r: Math.round((r / 255) * 1000) / 1000,
    g: Math.round((g / 255) * 1000) / 1000,
    b: Math.round((b / 255) * 1000) / 1000,
  }
}

export function figmaColorToHex(color: FigmaColorValue): string {
  const r = Math.round(Math.min(1, Math.max(0, color.r)) * 255)
  const g = Math.round(Math.min(1, Math.max(0, color.g)) * 255)
  const b = Math.round(Math.min(1, Math.max(0, color.b)) * 255)
  const toHex = (n: number) => n.toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toLowerCase()
}

/**
 * Maps canonical design tokens to Figma variable collections.
 * Per PRD §11.4: Collections for Primitives, Semantic Colors (Light/Dark), Spacing & Radius, Typography.
 */
export function mapTokensToFigmaCollections(
  spec: DesignSystemSpecification
): FigmaCollectionPayload[] {
  const collections: FigmaCollectionPayload[] = []

  // 1. Color Primitives Collection
  if (spec.foundations.colors) {
    const primitiveVars: FigmaVariablePayload[] = []
    const colors = spec.foundations.colors

    // Brand Primary scale
    if (colors.brand?.primary && typeof colors.brand.primary === 'object') {
      for (const [step, hex] of Object.entries(colors.brand.primary)) {
        if (typeof hex === 'string' && hex.startsWith('#')) {
          primitiveVars.push({
            name: `primary/${step}`,
            collectionName: 'Primitives',
            resolvedType: 'COLOR',
            value: hexToFigmaColor(hex),
            description: `Primary brand scale step ${step}`,
          })
        }
      }
    }

    // Brand Secondary scale
    if (colors.brand?.secondary && typeof colors.brand.secondary === 'object') {
      for (const [step, hex] of Object.entries(colors.brand.secondary)) {
        if (typeof hex === 'string' && hex.startsWith('#')) {
          primitiveVars.push({
            name: `secondary/${step}`,
            collectionName: 'Primitives',
            resolvedType: 'COLOR',
            value: hexToFigmaColor(hex),
            description: `Secondary brand scale step ${step}`,
          })
        }
      }
    }

    // Neutral scale
    if (colors.neutral && typeof colors.neutral === 'object') {
      for (const [step, hex] of Object.entries(colors.neutral)) {
        if (typeof hex === 'string' && hex.startsWith('#')) {
          primitiveVars.push({
            name: `neutral/${step}`,
            collectionName: 'Primitives',
            resolvedType: 'COLOR',
            value: hexToFigmaColor(hex),
            description: `Neutral scale step ${step}`,
          })
        }
      }
    }

    // Status colors
    if (colors.status) {
      const statusGroups: Array<'success' | 'warning' | 'danger' | 'info'> = [
        'success',
        'warning',
        'danger',
        'info',
      ]
      for (const group of statusGroups) {
        const val = colors.status[group]
        if (val) {
          const valAny: any = val
          if (typeof valAny === 'string' && valAny.startsWith('#')) {
            primitiveVars.push({
              name: `status/${group}`,
              collectionName: 'Primitives',
              resolvedType: 'COLOR',
              value: hexToFigmaColor(valAny),
              description: `Status ${group} base color`,
            })
          } else if (typeof valAny === 'object') {
            for (const [step, hex] of Object.entries(valAny)) {
              if (typeof hex === 'string' && hex.startsWith('#')) {
                primitiveVars.push({
                  name: `status/${group}/${step}`,
                  collectionName: 'Primitives',
                  resolvedType: 'COLOR',
                  value: hexToFigmaColor(hex),
                  description: `Status ${group} step ${step}`,
                })
              }
            }
          }
        }
      }
    }

    // Border colors
    if ((colors as any).border && typeof (colors as any).border === 'object') {
      for (const [key, hex] of Object.entries((colors as any).border)) {
        if (typeof hex === 'string' && (hex as string).startsWith('#')) {
          primitiveVars.push({
            name: `border/${key}`,
            collectionName: 'Primitives',
            resolvedType: 'COLOR',
            value: hexToFigmaColor(hex as string),
            description: `Border ${key} color`,
          })
        }
      }
    }

    if (primitiveVars.length > 0) {
      collections.push({
        name: 'Primitives',
        modes: ['Value'],
        variables: primitiveVars,
      })
    }
  }

  // 2. Semantic Color Collection with Light & Dark modes
  if (spec.themes) {
    const semanticVars: FigmaVariablePayload[] = []
    const light = spec.themes.light
    const dark = spec.themes.dark

    const addSemanticVar = (
      name: string,
      lightHex: string | undefined,
      darkHex: string | undefined,
      description: string
    ) => {
      if (!lightHex || !darkHex) return
      const lightColor = hexToFigmaColor(lightHex)
      const darkColor = hexToFigmaColor(darkHex)

      semanticVars.push({
        name,
        collectionName: 'Semantic Colors',
        resolvedType: 'COLOR',
        value: lightColor,
        valuesByMode: {
          Light: lightColor,
          Dark: darkColor,
        },
        description,
      })
    }

    const lightColors = (light as any)?.colors || light || {}
    const darkColors = (dark as any)?.colors || dark || {}

    // Backgrounds
    addSemanticVar('background/default', lightColors.background?.default, darkColors.background?.default, 'Default page background')
    addSemanticVar('background/subtle', lightColors.background?.subtle, darkColors.background?.subtle, 'Subtle background tint')
    addSemanticVar('background/canvas', lightColors.background?.canvas, darkColors.background?.canvas, 'Canvas background')

    // Surfaces
    const lSurf = typeof lightColors.surface === 'string' ? { primary: lightColors.surface, secondary: lightColors.surface } : lightColors.surface || { primary: '#FFFFFF', secondary: '#F8FAFC' }
    const dSurf = typeof darkColors.surface === 'string' ? { primary: darkColors.surface, secondary: darkColors.surface } : darkColors.surface || { primary: '#0F172A', secondary: '#1E293B' }
    addSemanticVar('surface/primary', lSurf.primary, dSurf.primary, 'Primary container surface')
    addSemanticVar('surface/secondary', lSurf.secondary, dSurf.secondary, 'Secondary surface card')
    addSemanticVar('surface/tertiary', (lSurf as any).tertiary || lSurf.secondary, (dSurf as any).tertiary || dSurf.secondary, 'Tertiary muted surface')
    addSemanticVar('surface/raised', (lSurf as any).raised || lSurf.primary, (dSurf as any).raised || dSurf.primary, 'Raised elevated surface')

    // Text
    addSemanticVar('text/primary', lightColors.text?.primary, darkColors.text?.primary, 'Primary body text')
    addSemanticVar('text/secondary', lightColors.text?.secondary, darkColors.text?.secondary, 'Secondary muted text')
    addSemanticVar('text/tertiary', lightColors.text?.tertiary, darkColors.text?.tertiary, 'Tertiary placeholder text')
    addSemanticVar('text/inverse', lightColors.text?.inverse, darkColors.text?.inverse, 'Inverse contrasting text')

    // Border
    addSemanticVar('border/default', lightColors.border?.default, darkColors.border?.default, 'Default structural border')
    addSemanticVar('border/subtle', lightColors.border?.subtle, darkColors.border?.subtle, 'Subtle divider border')
    addSemanticVar('border/strong', lightColors.border?.strong, darkColors.border?.strong, 'High-emphasis border')

    // Actions
    addSemanticVar('action/primary', lightColors.action?.primary, darkColors.action?.primary, 'Primary interactive action')
    addSemanticVar('action/primaryHover', lightColors.action?.primaryHover, darkColors.action?.primaryHover, 'Primary button hover state')
    addSemanticVar('action/primaryForeground', lightColors.action?.primaryForeground, darkColors.action?.primaryForeground, 'Primary button text')
    addSemanticVar('action/secondary', lightColors.action?.secondary, darkColors.action?.secondary, 'Secondary button background')
    addSemanticVar('action/secondaryHover', lightColors.action?.secondaryHover || lightColors.action?.secondary, darkColors.action?.secondaryHover || darkColors.action?.secondary, 'Secondary button hover state')

    // Status
    addSemanticVar('status/success', lightColors.status?.success, darkColors.status?.success, 'Success semantic indicator')
    addSemanticVar('status/warning', light.status?.warning, dark.status?.warning, 'Warning semantic indicator')
    addSemanticVar('status/danger', light.status?.danger, dark.status?.danger, 'Danger semantic indicator')
    addSemanticVar('status/info', light.status?.info, dark.status?.info, 'Information indicator')

    // Focus
    addSemanticVar('focus/ring', light.focus?.ring || light.action?.primary, dark.focus?.ring || dark.action?.primary, 'Accessible focus ring outline')

    collections.push({
      name: 'Semantic Colors',
      modes: ['Light', 'Dark'],
      variables: semanticVars,
    })
  }

  // 3. Spacing & Radius Collection
  if (spec.foundations.spacing) {
    const spacingVars: FigmaVariablePayload[] = []

    if (spec.foundations.spacing.scale) {
      for (const [key, val] of Object.entries(spec.foundations.spacing.scale)) {
        const num = parseInt(val.replace('px', ''), 10)
        if (!isNaN(num)) {
          spacingVars.push({
            name: `spacing/${key}`,
            collectionName: 'Spacing & Radius',
            resolvedType: 'FLOAT',
            value: num,
            description: `Spacing step ${key} (${num}px)`,
          })
        }
      }
    }

    if (spec.foundations.spacing.radius) {
      for (const [key, val] of Object.entries(spec.foundations.spacing.radius)) {
        if (val) {
          const num = parseInt(val.replace('px', ''), 10)
          if (!isNaN(num)) {
            spacingVars.push({
              name: `radius/${key}`,
              collectionName: 'Spacing & Radius',
              resolvedType: 'FLOAT',
              value: num,
              description: `Border radius ${key} (${num}px)`,
            })
          }
        }
      }
    }

    if (spacingVars.length > 0) {
      collections.push({
        name: 'Spacing & Radius',
        modes: ['Value'],
        variables: spacingVars,
      })
    }
  }

  // 4. Typography Collection
  if (spec.foundations.typography) {
    const typographyVars: FigmaVariablePayload[] = []
    const typo = spec.foundations.typography

    // Font Families
    if (typo.fontFamilies) {
      if (typo.fontFamilies.primary) {
        typographyVars.push({
          name: 'fontFamily/primary',
          collectionName: 'Typography',
          resolvedType: 'STRING',
          value: typo.fontFamilies.primary,
          description: 'Primary body font family',
        })
      }
      if (typo.fontFamilies.secondary) {
        typographyVars.push({
          name: 'fontFamily/secondary',
          collectionName: 'Typography',
          resolvedType: 'STRING',
          value: typo.fontFamilies.secondary,
          description: 'Secondary heading font family',
        })
      }
      if (typo.fontFamilies.mono) {
        typographyVars.push({
          name: 'fontFamily/mono',
          collectionName: 'Typography',
          resolvedType: 'STRING',
          value: typo.fontFamilies.mono,
          description: 'Monospace code font family',
        })
      }
    }

    // Font Sizes and Line Heights
    if (typo.scale) {
      for (const [scaleKey, textStyle] of Object.entries(typo.scale)) {
        if (!textStyle) continue
        const fontSizeNum = parseInt(String(textStyle.fontSize).replace('px', ''), 10)
        if (!isNaN(fontSizeNum)) {
          typographyVars.push({
            name: `fontSize/${scaleKey}`,
            collectionName: 'Typography',
            resolvedType: 'FLOAT',
            value: fontSizeNum,
            description: `Font size for ${scaleKey} (${fontSizeNum}px)`,
          })
        }

        const lineHeightNum = parseFloat(String(textStyle.lineHeight).replace('px', ''))
        if (!isNaN(lineHeightNum)) {
          typographyVars.push({
            name: `lineHeight/${scaleKey}`,
            collectionName: 'Typography',
            resolvedType: 'FLOAT',
            value: lineHeightNum,
            description: `Line height for ${scaleKey}`,
          })
        }

        const fontWeightNum = parseInt(String(textStyle.fontWeight), 10)
        if (!isNaN(fontWeightNum)) {
          typographyVars.push({
            name: `fontWeight/${scaleKey}`,
            collectionName: 'Typography',
            resolvedType: 'FLOAT',
            value: fontWeightNum,
            description: `Font weight for ${scaleKey}`,
          })
        }
      }
    }

    if (typographyVars.length > 0) {
      collections.push({
        name: 'Typography',
        modes: ['Value'],
        variables: typographyVars,
      })
    }
  }

  return collections
}

export const mapTokensToFigmaVariables = mapTokensToFigmaCollections

