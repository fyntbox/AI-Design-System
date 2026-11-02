import { z } from 'zod'
import { ColorFoundationsSchema } from './color.schema'
import { TypographyFoundationsSchema } from './typography.schema'
import { SpacingFoundationsSchema } from './spacing.schema'
import { GridLayoutFoundationsSchema } from './grid.schema'
import { ThemesFoundationsSchema } from './theme.schema'
import { ComponentSpecificationSchema } from './component.schema'
import { MotionFoundationsSchema } from './motion.schema'

export const DesignSystemFoundationsSchema = z.object({
  colors: ColorFoundationsSchema,
  typography: TypographyFoundationsSchema,
  spacing: SpacingFoundationsSchema,
  grid: GridLayoutFoundationsSchema,
})
export type DesignSystemFoundations = z.infer<typeof DesignSystemFoundationsSchema>

export const DesignSystemSpecificationSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  version: z.string().default('1.0.0'),
  description: z.string().optional(),
  framework: z.string().default('react'),
  platform: z.string().default('web'),
  mode: z.array(z.enum(['light', 'dark'])).default(['light', 'dark']),
  foundations: DesignSystemFoundationsSchema,
  themes: ThemesFoundationsSchema,
  components: z.array(ComponentSpecificationSchema).default([]),
  motion: MotionFoundationsSchema.optional(),
  metadata: z
    .object({
      brandPersonality: z.string().optional(),
      targetAudience: z.string().optional(),
      generatedAt: z.string().optional(),
      generatorModel: z.string().optional(),
    })
    .catchall(z.unknown())
    .optional(),
})

export type DesignSystemSpecification = z.infer<typeof DesignSystemSpecificationSchema>

