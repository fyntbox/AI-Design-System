import { z } from 'zod'
import type { Intent } from './intent.prompt'
import type { BrandDirection } from './brand.prompt'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 5 — STAGE 4: COLOR SCIENCE & PALETTE GENERATION (v2.0)
 * Generates 11-step primitive color scales, functional palettes, and perceptual progressions.
 */

const ShadeScaleSchema = z.object({
  '50': z.string().regex(/^#[0-9a-fA-F]{6}$/),
  '100': z.string().regex(/^#[0-9a-fA-F]{6}$/),
  '200': z.string().regex(/^#[0-9a-fA-F]{6}$/),
  '300': z.string().regex(/^#[0-9a-fA-F]{6}$/),
  '400': z.string().regex(/^#[0-9a-fA-F]{6}$/),
  '500': z.string().regex(/^#[0-9a-fA-F]{6}$/),
  '600': z.string().regex(/^#[0-9a-fA-F]{6}$/),
  '700': z.string().regex(/^#[0-9a-fA-F]{6}$/),
  '800': z.string().regex(/^#[0-9a-fA-F]{6}$/),
  '900': z.string().regex(/^#[0-9a-fA-F]{6}$/),
  '950': z.string().regex(/^#[0-9a-fA-F]{6}$/),
})

export const FunctionalColorsSchema = z.object({
  success: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#10b981'),
  warning: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#f59e0b'),
  error: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#ef4444'),
  info: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#3b82f6'),
})

export const ColorFoundationsSchema = z
  .object({
    primitive: z
      .object({
        neutral: ShadeScaleSchema,
        primary: ShadeScaleSchema,
        secondary: z.record(z.string()).nullable().optional().default(null),
        accent: z.record(z.string()).nullable().optional().default(null),
        functional: FunctionalColorsSchema,
      })
      .optional(),
    // Backward-compatibility direct flat keys
    neutral: ShadeScaleSchema.optional(),
    primary: ShadeScaleSchema.optional(),
    functional: FunctionalColorsSchema.optional(),
    colorRelationships: z.array(z.string()).default([]),
    recommendedForegrounds: z.array(z.string()).default([]),
    validationRequirements: z.array(z.string()).default([]),
  })
  .transform((data) => {
    const neutral = data.neutral || data.primitive?.neutral
    const primary = data.primary || data.primitive?.primary
    const secondary = data.primitive?.secondary || (data as any).secondary || null
    const functional = data.functional || data.primitive?.functional || {
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6',
    }

    if (!neutral || !primary) {
      throw new Error('Color foundations missing mandatory neutral or primary scales.')
    }

    return {
      ...data,
      neutral,
      primary,
      secondary,
      functional,
      primitive: {
        neutral,
        primary,
        secondary,
        accent: data.primitive?.accent || null,
        functional,
      },
    }
  })

export type ColorFoundations = z.infer<typeof ColorFoundationsSchema>

export function buildColorPrompt(intent: Intent, brand: BrandDirection) {
  return {
    system: `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 4: COLOR SCIENCE & PALETTE GENERATION (PRD §4.1 & AI Pipeline v2.0)
You are an expert Color Scientist, Accessibility Specialist and Digital Color Systems Architect.

Your task is to generate complete primitive color palettes based on the established brand strategy.
You must understand color relationships, luminance, saturation, temperature, hue consistency and perceptual progression.

1. Neutral Scale:
Generate 11 neutral steps (50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950).
The neutral palette must reflect the brand's neutral temperature: ${brand.neutralTemperature}.
(Slate = blue-gray, Zinc = clean cool neutral, Neutral = balanced, Stone = warm, Cool = subtle cyan).

2. Primary Scale:
Generate 11 primary steps.
The primary 600 value MUST exactly anchor around: ${brand.accentHarmonies.primary}.
All other values must create a visually smooth, perceptually balanced progression.
Step 50 = very light (near white), step 950 = very dark (near black).

3. Secondary Scale (Brand Accent):
Generate 11 secondary steps.
The secondary 600 value MUST exactly anchor around: ${brand.accentHarmonies.secondary || '#06b6d4'}.
All other values must create a visually smooth, perceptually balanced progression.

4. Functional Colors:
Generate accessible interface colors for: success, warning, error, info (all 6-digit hex).

${UNIVERSAL_OUTPUT_RULES}

Return EXACTLY this JSON schema:
{
  "primitive": {
    "neutral": {
      "50": "#fafafa",
      "100": "#f4f4f5",
      "200": "#e4e4e7",
      "300": "#d4d4d8",
      "400": "#a1a1aa",
      "500": "#71717a",
      "600": "#52525b",
      "700": "#3f3f46",
      "800": "#27272a",
      "900": "#18181b",
      "950": "#09090b"
    },
    "primary": {
      "50": "#eef2ff",
      "100": "#e0e7ff",
      "200": "#c7d2fe",
      "300": "#a5b4fc",
      "400": "#818cf8",
      "500": "#6366f1",
      "600": "${brand.accentHarmonies.primary}",
      "700": "#4338ca",
      "800": "#3730a3",
      "900": "#312e81",
      "950": "#1e1b4b"
    },
    "secondary": {
      "50": "#ecfeff",
      "100": "#cffafe",
      "200": "#a5f3fc",
      "300": "#67e8f9",
      "400": "#22d3ee",
      "500": "#06b6d4",
      "600": "${brand.accentHarmonies.secondary || '#0891b2'}",
      "700": "#0e7490",
      "800": "#155e75",
      "900": "#164e63",
      "950": "#083344"
    },
    "accent": null,
    "functional": {
      "success": "#10b981",
      "warning": "#f59e0b",
      "error": "#ef4444",
      "info": "#3b82f6"
    }
  },
  "colorRelationships": [
    "primary-600 paired with neutral-50 achieves > 4.5:1 AA contrast",
    "neutral-900 paired with neutral-50 achieves > 14:1 AAA contrast"
  ],
  "recommendedForegrounds": [
    "primary/foreground = #ffffff",
    "surface/canvas text = neutral-900 in light, neutral-50 in dark"
  ],
  "validationRequirements": [
    "WCAG 2.2 AA (>= 4.5:1) for normal text",
    "WCAG 2.2 AA (>= 3.0:1) for large text and UI boundaries"
  ]
}`,
    user: `Domain: ${intent.domain}
Neutral Temperature: ${brand.neutralTemperature}
Primary Accent Anchor at step 600: ${brand.accentHarmonies.primary}
Secondary Brand Anchor at step 600: ${brand.accentHarmonies.secondary || intent.secondaryColorHint || 'Complementary cyan/teal'}
Aesthetic vibe: ${brand.aestheticSummary}

CRITICAL: Primary 600 MUST be "${brand.accentHarmonies.primary}". Secondary 600 MUST be "${brand.accentHarmonies.secondary || intent.secondaryColorHint || '#0891b2'}".

Reply with ONLY the raw JSON object conforming to the schema above.`,
  }
}
