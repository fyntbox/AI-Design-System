import type {
  ColorScale,
  ColorFoundations,
  SpacingScale,
  RadiusScale,
  TypographyFoundations,
  ThemesFoundations,
} from '@dso/schemas'

export interface DTCGTokenItem<T = string | number> {
  $value: T
  $type: string
  $description?: string
  $extensions?: Record<string, unknown>
}

export type DTCGTokenGroup = Record<string, DTCGTokenItem | Record<string, unknown>>

export interface DTCGExportInput {
  color?: ColorFoundations | Record<string, any>
  spacing?: SpacingScale
  radius?: RadiusScale
  typography?: TypographyFoundations
  themes?: ThemesFoundations
}

/**
 * W3C Design Tokens Community Group (DTCG) Exporter (Phase 3)
 * Formats canonical design foundations into strict W3C DTCG specification JSON.
 */
export function exportToDtcg(input: DTCGExportInput): Record<string, DTCGTokenGroup> {
  const root: Record<string, DTCGTokenGroup> = {}

  // 1. Color Scales
  if (input.color) {
    const colorGroup: DTCGTokenGroup = {}

    // Helper to format scale
    const formatScale = (scaleObj: Record<string, string>, prefix: string) => {
      const group: Record<string, DTCGTokenItem<string>> = {}
      for (const [step, hex] of Object.entries(scaleObj)) {
        if (typeof hex === 'string') {
          group[step] = {
            $value: hex,
            $type: 'color',
            $description: `${prefix} shade ${step}`,
          }
        }
      }
      return group
    }

    const c = input.color as any
    if (c.brand?.primary) {
      colorGroup['brand-primary'] = formatScale(c.brand.primary, 'Brand Primary')
    }
    if (c.brand?.secondary) {
      colorGroup['brand-secondary'] = formatScale(c.brand.secondary, 'Brand Secondary')
    }
    if (c.neutral) {
      colorGroup['neutral'] = formatScale(c.neutral, 'Neutral')
    }
    if (c.status?.success) {
      colorGroup['status-success'] = formatScale(c.status.success, 'Success')
    }
    if (c.status?.danger) {
      colorGroup['status-danger'] = formatScale(c.status.danger, 'Danger')
    }
    if (c.status?.warning) {
      colorGroup['status-warning'] = formatScale(c.status.warning, 'Warning')
    }
    if (c.scales) {
      for (const [scaleName, scale] of Object.entries(c.scales)) {
        colorGroup[scaleName] = formatScale(scale as Record<string, string>, scaleName)
      }
    }

    root['color'] = colorGroup
  }

  // 2. Spatial Grid (4px scale)
  if (input.spacing) {
    const spacingGroup: Record<string, DTCGTokenItem<string>> = {}
    for (const [step, val] of Object.entries(input.spacing)) {
      spacingGroup[step] = {
        $value: val,
        $type: 'dimension',
        $description: `Spatial step ${step} (${val})`,
      }
    }
    root['spacing'] = spacingGroup
  }

  // 3. Border Radii
  if (input.radius) {
    const radiusGroup: Record<string, DTCGTokenItem<string>> = {}
    for (const [key, val] of Object.entries(input.radius)) {
      radiusGroup[key] = {
        $value: val,
        $type: 'dimension',
        $description: `Border radius ${key}`,
      }
    }
    root['radius'] = radiusGroup
  }

  // 4. Themes (Light and Dark Semantic Parity)
  if (input.themes) {
    const themeGroup: DTCGTokenGroup = {}

    if (input.themes.light?.colors) {
      themeGroup['light'] = {
        $description: 'Light theme semantic color tokens',
        surface: {
          primary: { $value: input.themes.light.colors.surface.primary, $type: 'color' },
          secondary: { $value: input.themes.light.colors.surface.secondary, $type: 'color' },
        },
        text: {
          primary: { $value: input.themes.light.colors.text.primary, $type: 'color' },
          secondary: { $value: input.themes.light.colors.text.secondary, $type: 'color' },
        },
        action: {
          primary: { $value: input.themes.light.colors.action.primary, $type: 'color' },
          primaryHover: { $value: input.themes.light.colors.action.primaryHover, $type: 'color' },
        },
      }
    }

    if (input.themes.dark?.colors) {
      themeGroup['dark'] = {
        $description: 'Dark theme semantic color tokens',
        surface: {
          primary: { $value: input.themes.dark.colors.surface.primary, $type: 'color' },
          secondary: { $value: input.themes.dark.colors.surface.secondary, $type: 'color' },
        },
        text: {
          primary: { $value: input.themes.dark.colors.text.primary, $type: 'color' },
          secondary: { $value: input.themes.dark.colors.text.secondary, $type: 'color' },
        },
        action: {
          primary: { $value: input.themes.dark.colors.action.primary, $type: 'color' },
          primaryHover: { $value: input.themes.dark.colors.action.primaryHover, $type: 'color' },
        },
      }
    }

    root['theme'] = themeGroup
  }

  return root
}
