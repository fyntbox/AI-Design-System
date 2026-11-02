import { z } from 'zod'
import type { Intent } from './intent.prompt'

export const BrandDirectionSchema = z.object({
  aestheticSummary: z.string(),
  neutralTemperature: z.enum(['slate', 'zinc', 'neutral', 'stone', 'cool']).default('zinc'),
  accentHarmonies: z.object({
    primary: z.string().describe('Hex color for primary accent (step 600)'),
    secondary: z.string().optional().describe('Complementary or analogous accent'),
    accentVibe: z.string(),
  }),
  contrastStrategy: z.enum(['high-contrast', 'balanced', 'soft']).default('high-contrast'),
  radiusBaseline: z.enum(['sharp', 'subtle', 'rounded', 'pill']).default('subtle'),
})

export type BrandDirection = z.infer<typeof BrandDirectionSchema>

export function buildBrandPrompt(intent: Intent, projectName: string) {
  return {
    system: `You are a principal brand systems architect.
Given an analyzed intent, determine the precise brand aesthetic, color harmony, neutral temperature, and radius strategy.
Return pure valid JSON matching the BrandDirectionSchema.`,
    user: `Project: ${projectName}
Domain: ${intent.domain}
Personality: ${intent.brandPersonality.join(', ')}
Density: ${intent.dataDensity}
Primary Hue Hint: ${intent.primaryColorHint || 'Neutral slate/blue'}
Font Mood: ${intent.fontMood}`,
  }
}

