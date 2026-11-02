import { z } from 'zod'
import type { Intent } from './intent.prompt'
import type { BrandDirection } from './brand.prompt'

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

export const ColorFoundationsSchema = z.object({
  neutral: ShadeScaleSchema,
  primary: ShadeScaleSchema,
  functional: z.object({
    success: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#10b981'),
    warning: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#f59e0b'),
    error: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#ef4444'),
    info: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#3b82f6'),
  }),
})

export type ColorFoundations = z.infer<typeof ColorFoundationsSchema>

export function buildColorPrompt(intent: Intent, brand: BrandDirection) {
  return {
    system: `You are an expert color science architect for digital design systems.
Generate complete 11-step primitive color scales (50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950) in valid 6-character hex format (#RRGGBB).
Rules:
1. Neutral scale must reflect the specified neutral temperature (${brand.neutralTemperature}).
2. Primary scale must be centered around the anchor hex ${brand.accentHarmonies.primary} at step 600.
3. Steps 50 to 950 must have smooth perceptual lightness progression.
4. Functional colors must be accessible.
Return pure valid JSON matching ColorFoundationsSchema.`,
    user: `Domain: ${intent.domain}
Neutral Temperature: ${brand.neutralTemperature}
Primary Accent Anchor: ${brand.accentHarmonies.primary}
Aesthetic: ${brand.aestheticSummary}`,
  }
}

