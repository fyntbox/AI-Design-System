import { z } from 'zod'
import type { Intent } from './intent.prompt'

export const TypographyFoundationsSchema = z.object({
  fontFamily: z.object({
    sans: z.string().default('ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'),
    heading: z.string().default('ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'),
    mono: z.string().default('ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'),
  }),
  scale: z.object({
    xs: z.object({ fontSize: z.string(), lineHeight: z.string(), letterSpacing: z.string().optional() }),
    sm: z.object({ fontSize: z.string(), lineHeight: z.string(), letterSpacing: z.string().optional() }),
    md: z.object({ fontSize: z.string(), lineHeight: z.string(), letterSpacing: z.string().optional() }),
    lg: z.object({ fontSize: z.string(), lineHeight: z.string(), letterSpacing: z.string().optional() }),
    xl: z.object({ fontSize: z.string(), lineHeight: z.string(), letterSpacing: z.string().optional() }),
    '2xl': z.object({ fontSize: z.string(), lineHeight: z.string(), letterSpacing: z.string().optional() }),
    '3xl': z.object({ fontSize: z.string(), lineHeight: z.string(), letterSpacing: z.string().optional() }),
  }),
})

export type TypographyFoundations = z.infer<typeof TypographyFoundationsSchema>

export function buildTypographyPrompt(intent: Intent) {
  return {
    system: `You are a typography systems specialist.
Define font families and a proportional type scale matching the requested mood (${intent.fontMood}) and density (${intent.dataDensity}).
Return pure valid JSON matching TypographyFoundationsSchema.`,
    user: `Domain: ${intent.domain}
Mood: ${intent.fontMood}
Density: ${intent.dataDensity}`,
  }
}

