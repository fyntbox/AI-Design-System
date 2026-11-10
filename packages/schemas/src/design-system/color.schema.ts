import { z } from 'zod'

export const ColorScaleStepSchema = z.enum([
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
])
export type ColorScaleStep = z.infer<typeof ColorScaleStepSchema>

export const ColorValueSchema = z.object({
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/, 'Must be valid hex color'),
  rgb: z.string().optional(),
  hsl: z.string().optional(),
})
export type ColorValue = z.infer<typeof ColorValueSchema>

export const ColorScaleSchema = z.record(ColorScaleStepSchema, z.string())
export type ColorScale = z.infer<typeof ColorScaleSchema>

export const ColorDefinitionSchema = z.object({
  name: z.string(),
  value: z.string(), // Hex or token reference e.g. "{primitive.color.gray.950}"
  rgb: z.string().optional(),
  hsl: z.string().optional(),
  role: z.string().optional(),
  description: z.string().optional(),
  isLocked: z.boolean().default(false),
  contrastRatio: z.number().optional(),
  wcagLevel: z.enum(['AA', 'AAA', 'FAIL']).optional(),
  usageGuidelines: z.string().optional(),
})
export type ColorDefinition = z.infer<typeof ColorDefinitionSchema>

export const ColorFoundationsSchema = z.object({
  brand: z.object({
    primary: z.union([ColorScaleSchema, z.record(z.string(), z.string())]),
    secondary: z.union([ColorScaleSchema, z.record(z.string(), z.string())]).optional(),
    accent: z.union([ColorScaleSchema, z.record(z.string(), z.string())]).optional(),
  }),
  neutral: ColorScaleSchema,
  status: z.object({
    success: z.union([ColorScaleSchema, z.record(z.string(), z.string())]),
    warning: z.union([ColorScaleSchema, z.record(z.string(), z.string())]),
    danger: z.union([ColorScaleSchema, z.record(z.string(), z.string())]),
    info: z.union([ColorScaleSchema, z.record(z.string(), z.string())]).optional(),
  }),
  border: z
    .object({
      subtle: z.string().optional(),
      default: z.string().optional(),
      strong: z.string().optional(),
      focus: z.string().optional(),
    })
    .optional(),
})
export type ColorFoundations = z.infer<typeof ColorFoundationsSchema>

