import type { DesignToken } from '@ds-os/design-core'

export type RadiusPreset = 'sharp' | 'subtle' | 'rounded' | 'pill'

const PRESET_VALUES: Record<RadiusPreset, Record<string, string>> = {
  sharp: {
    none: '0px',
    sm: '2px',
    md: '4px',
    lg: '6px',
    xl: '8px',
    full: '9999px',
  },
  subtle: {
    none: '0px',
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },
  rounded: {
    none: '0px',
    sm: '6px',
    md: '10px',
    lg: '16px',
    xl: '24px',
    full: '9999px',
  },
  pill: {
    none: '0px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    full: '9999px',
  },
}

/**
 * Deterministic border radius scale generator.
 * Per PRD §4.4.
 */
export function generateRadiusScale(preset: RadiusPreset = 'subtle'): Record<string, DesignToken> {
  const values = PRESET_VALUES[preset] || PRESET_VALUES.subtle
  const tokens: Record<string, DesignToken> = {}

  for (const [key, val] of Object.entries(values)) {
    tokens[`radius/${key}`] = {
      $type: 'dimension',
      $value: val,
      $description: `Border radius ${key} (${preset} preset)`,
    }
  }

  return tokens
}

