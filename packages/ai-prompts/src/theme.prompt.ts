import { z } from 'zod'
import type { ColorFoundations } from './color.prompt'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 8 — STAGE 7: LIGHT & DARK THEME ENGINEERING (v2.0)
 * Maps primitive color palettes into semantic tokens for dual themes with WCAG 2.2 AA validation.
 */

export const SemanticThemeMappingSchema = z.object({
  surface: z.object({
    canvas: z.string().describe('Hex for outer page canvas'),
    primary: z.string().describe('Hex for main cards/surfaces'),
    secondary: z.string().describe('Hex for secondary containers / table headers'),
    tertiary: z.string().describe('Hex for hover / active surface states'),
  }),
  text: z.object({
    primary: z.string().describe('High contrast body and heading text hex'),
    secondary: z.string().describe('Medium contrast supporting text hex'),
    tertiary: z.string().describe('Muted text / placeholders hex'),
    inverse: z.string().describe('Text on inverted backgrounds hex'),
  }),
  border: z.object({
    default: z.string().describe('Standard card and divider borders hex'),
    strong: z.string().describe('Emphasis borders / input borders on focus hex'),
    subtle: z.string().describe('Very faint separation lines hex'),
  }),
  action: z.object({
    primary: z.string().describe('Primary interactive element background hex'),
    primaryHover: z.string().describe('Primary interactive hover state hex'),
    primaryForeground: z.string().describe('Text/icon color on primary button hex'),
  }),
  focus: z
    .object({
      ring: z.string().default('#4f46e5'),
    })
    .default({}),
  status: z
    .object({
      success: z.string().default('#10b981'),
      warning: z.string().default('#f59e0b'),
      error: z.string().default('#ef4444'),
      info: z.string().default('#3b82f6'),
    })
    .default({}),
  overlay: z
    .object({
      backdrop: z.string().default('rgba(0, 0, 0, 0.5)'),
    })
    .default({}),
})

export type SemanticThemeMapping = z.infer<typeof SemanticThemeMappingSchema>

export const DualThemeSchema = z
  .object({
    themes: z
      .object({
        light: z.object({ color: SemanticThemeMappingSchema }),
        dark: z.object({ color: SemanticThemeMappingSchema }),
      })
      .optional(),
    // Backward-compatibility direct flat keys
    light: SemanticThemeMappingSchema.optional(),
    dark: SemanticThemeMappingSchema.optional(),
    themeMappings: z.array(z.string()).default([]),
    contrastRequirements: z.array(z.string()).default([]),
    themeGuidelines: z.array(z.string()).default([]),
  })
  .transform((data) => {
    const light = data.light || data.themes?.light.color
    const dark = data.dark || data.themes?.dark.color

    if (!light || !dark) {
      throw new Error('DualThemeSchema missing light or dark theme definitions.')
    }

    return {
      ...data,
      light,
      dark,
      themes: {
        light: { color: light },
        dark: { color: dark },
      },
    }
  })

export type DualTheme = z.infer<typeof DualThemeSchema>

export function buildThemePrompt(colors: ColorFoundations) {
  return {
    system: `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 7: LIGHT & DARK THEME ENGINEERING (PRD §4.4 & AI Pipeline v2.0)
You are a Principal Accessibility Engineer and Design Theme Architect.

Generate complete semantic mappings for LIGHT and DARK themes.
Preserve brand identity while ensuring WCAG 2.2 AA accessibility and visual depth consistency.

RULES:
1. Light theme: light surfaces (neutral 50-100) with dark text (neutral 800-950).
2. Dark theme: deep surfaces (neutral 900-950) with light text (neutral 50-200). Not just inverted; create rich authentic depth.
3. WCAG 2.2 AA Target: minimum 4.5:1 contrast for normal text, 3:1 for large text and UI boundaries.
4. Action Primary: uses primary scale colors with high contrast foreground.
5. All values must be valid 6-character hex colors starting with #.

${UNIVERSAL_OUTPUT_RULES}

Return EXACTLY this JSON schema:
{
  "themes": {
    "light": {
      "color": {
        "surface": {
          "canvas": "#ffffff",
          "primary": "#fafafa",
          "secondary": "#f4f4f5",
          "tertiary": "#e4e4e7"
        },
        "text": {
          "primary": "#18181b",
          "secondary": "#52525b",
          "tertiary": "#71717a",
          "inverse": "#ffffff"
        },
        "border": {
          "default": "#e4e4e7",
          "strong": "#a1a1aa",
          "subtle": "#f4f4f5"
        },
        "action": {
          "primary": "#4f46e5",
          "primaryHover": "#4338ca",
          "primaryForeground": "#ffffff"
        },
        "focus": { "ring": "#4f46e5" },
        "status": {
          "success": "#10b981",
          "warning": "#f59e0b",
          "error": "#ef4444",
          "info": "#3b82f6"
        },
        "overlay": { "backdrop": "rgba(0, 0, 0, 0.5)" }
      }
    },
    "dark": {
      "color": {
        "surface": {
          "canvas": "#09090b",
          "primary": "#18181b",
          "secondary": "#27272a",
          "tertiary": "#3f3f46"
        },
        "text": {
          "primary": "#fafafa",
          "secondary": "#a1a1aa",
          "tertiary": "#71717a",
          "inverse": "#09090b"
        },
        "border": {
          "default": "#27272a",
          "strong": "#52525b",
          "subtle": "#18181b"
        },
        "action": {
          "primary": "#6366f1",
          "primaryHover": "#818cf8",
          "primaryForeground": "#ffffff"
        },
        "focus": { "ring": "#818cf8" },
        "status": {
          "success": "#34d399",
          "warning": "#fbbf24",
          "error": "#f87171",
          "info": "#60a5fa"
        },
        "overlay": { "backdrop": "rgba(0, 0, 0, 0.7)" }
      }
    }
  },
  "themeMappings": [
    "color/text/primary maps to neutral-900 (light) and neutral-50 (dark)",
    "color/surface/canvas maps to white (light) and neutral-950 (dark)"
  ],
  "contrastRequirements": [
    "Text primary: > 14:1 AAA on canvas",
    "Text secondary: > 4.5:1 AA on primary surface"
  ],
  "themeGuidelines": [
    "Maintain semantic meaning across modes without altering token keys"
  ]
}`,
    user: `Available primitive colors:
Neutral scale: ${JSON.stringify(colors.neutral)}
Primary scale: ${JSON.stringify(colors.primary)}
Secondary scale: ${JSON.stringify(colors.secondary || { '600': '#06b6d4' })}
Functional: ${JSON.stringify(colors.functional)}

Reply with ONLY the raw JSON object conforming to the schema above.`,
  }
}
