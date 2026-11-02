import { z } from 'zod'

export const RadiusPersonalitySchema = z.enum([
  'sharp',
  'minimal',
  'soft',
  'rounded',
  'fully-rounded',
])
export type RadiusPersonality = z.infer<typeof RadiusPersonalitySchema>

export const SpacingScaleSchema = z.record(z.string(), z.string())
export type SpacingScale = z.infer<typeof SpacingScaleSchema>

export const RadiusScaleSchema = z.object({
  none: z.string().default('0px'),
  xs: z.string().optional(),
  sm: z.string(),
  md: z.string(),
  lg: z.string(),
  xl: z.string().optional(),
  '2xl': z.string().optional(),
  full: z.string().default('9999px'),
})
export type RadiusScale = z.infer<typeof RadiusScaleSchema>

export const SpacingFoundationsSchema = z.object({
  base: z.number().default(4),
  scale: SpacingScaleSchema,
  radius: RadiusScaleSchema,
  radiusPersonality: RadiusPersonalitySchema.default('minimal'),
})
export type SpacingFoundations = z.infer<typeof SpacingFoundationsSchema>

