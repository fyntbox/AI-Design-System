import type { ThemesFoundations, SemanticColors } from '@dso/schemas'

export interface ThemeGenerationInput {
  primaryHex: string
  neutralScale?: Record<string, string>
}

/**
 * Builds synchronized Light and Dark themes with semantic tokens.
 */
export function generateThemesFoundations(input: ThemeGenerationInput): ThemesFoundations {
  const primary = input.primaryHex || '#111827'

  const lightColors: SemanticColors = {
    background: {
      default: '#FFFFFF',
      subtle: '#F9FAFB',
      canvas: '#F3F4F6',
    },
    surface: {
      primary: '#FFFFFF',
      secondary: '#F3F4F6',
      tertiary: '#E5E7EB',
      raised: '#FFFFFF',
    },
    text: {
      primary: '#111827',
      secondary: '#4B5563',
      tertiary: '#9CA3AF',
      inverse: '#FFFFFF',
    },
    border: {
      default: '#E5E7EB',
      subtle: '#F3F4F6',
      strong: '#D1D5DB',
    },
    action: {
      primary,
      primaryHover: '#1F2937',
      primaryForeground: '#FFFFFF',
      secondary: '#F3F4F6',
      secondaryHover: '#E5E7EB',
    },
    status: {
      success: '#10B981',
      warning: '#F59E0B',
      danger: '#EF4444',
      info: '#3B82F6',
    },
    focus: {
      ring: primary,
    },
  }

  const darkColors: SemanticColors = {
    background: {
      default: '#09090B',
      subtle: '#121214',
      canvas: '#000000',
    },
    surface: {
      primary: '#18181B',
      secondary: '#27272A',
      tertiary: '#3F3F46',
      raised: '#27272A',
    },
    text: {
      primary: '#F9FAFB',
      secondary: '#A1A1AA',
      tertiary: '#71717A',
      inverse: '#111827',
    },
    border: {
      default: '#27272A',
      subtle: '#18181B',
      strong: '#3F3F46',
    },
    action: {
      primary: '#FFFFFF',
      primaryHover: '#E4E4E7',
      primaryForeground: '#09090B',
      secondary: '#27272A',
      secondaryHover: '#3F3F46',
    },
    status: {
      success: '#34D399',
      warning: '#FBBF24',
      danger: '#F87171',
      info: '#60A5FA',
    },
    focus: {
      ring: '#FFFFFF',
    },
  }

  return {
    defaultMode: 'dark',
    light: {
      mode: 'light',
      colors: lightColors,
    },
    dark: {
      mode: 'dark',
      colors: darkColors,
    },
  }
}

export function generateThemeMap(colorsOrInput: any): ThemesFoundations {
  const primaryHex =
    typeof colorsOrInput === 'string'
      ? colorsOrInput
      : colorsOrInput?.brand?.primary?.['600'] ||
        colorsOrInput?.primaryHex ||
        '#111827'
  return generateThemesFoundations({ primaryHex })
}

