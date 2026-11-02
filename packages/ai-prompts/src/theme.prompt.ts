import { z } from 'zod'
import type { ColorFoundations } from './color.prompt'

export const SemanticThemeMappingSchema = z.object({
  surface: z.object({
    canvas: z.string().describe('Reference to primitive token or hex for outer page canvas'),
    primary: z.string().describe('Reference to primitive token or hex for main cards/surfaces'),
    secondary: z.string().describe('Reference for secondary containers / table headers'),
    tertiary: z.string().describe('Reference for hover / active surface states'),
  }),
  text: z.object({
    primary: z.string().describe('High contrast body and heading text'),
    secondary: z.string().describe('Medium contrast supporting text'),
    tertiary: z.string().describe('Muted text / placeholders'),
    inverse: z.string().describe('Text on inverted backgrounds'),
  }),
  border: z.object({
    default: z.string().describe('Standard card and divider borders'),
    strong: z.string().describe('Emphasis borders / input borders on focus'),
    subtle: z.string().describe('Very faint separation lines'),
  }),
  action: z.object({
    primary: z.string().describe('Primary interactive element background'),
    primaryHover: z.string().describe('Primary interactive hover state'),
    primaryForeground: z.string().describe('Text/icon color on primary button'),
  }),
})

export type SemanticThemeMapping = z.infer<typeof SemanticThemeMappingSchema>

export const DualThemeSchema = z.object({
  light: SemanticThemeMappingSchema,
  dark: SemanticThemeMappingSchema,
})

export type DualTheme = z.infer<typeof DualThemeSchema>

export function buildThemePrompt(colors: ColorFoundations) {
  return {
    system: `You are an accessibility and theme systems engineer.
Map primitive color scales to semantic design tokens for both LIGHT and DARK themes.
Rules:
1. Light theme: Light surfaces (50/white) with dark text (900/950).
2. Dark theme: Dark surfaces (900/950) with light text (50/100). Do NOT simply invert colors; create an authentic, depth-rich dark mode.
3. Every surface and text pairing must guarantee WCAG 2.1 AA (≥ 4.5:1 for text/primary) contrast.
4. Action primary should be distinct and purposeful.
Return pure valid JSON matching DualThemeSchema.`,
    user: `Primitive colors available:
Neutral scale: ${JSON.stringify(colors.neutral)}
Primary scale: ${JSON.stringify(colors.primary)}
Functional: ${JSON.stringify(colors.functional)}`,
  }
}

