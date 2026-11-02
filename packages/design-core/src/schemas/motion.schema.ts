import { z } from 'zod'

export const MotionDurationScaleSchema = z.object({
  instant: z.string().default('50ms'),
  fast: z.string().default('150ms'),
  normal: z.string().default('250ms'),
  slow: z.string().default('400ms'),
})
export type MotionDurationScale = z.infer<typeof MotionDurationScaleSchema>

export const MotionEasingScaleSchema = z.object({
  linear: z.string().default('linear'),
  easeIn: z.string().default('cubic-bezier(0.4, 0, 1, 1)'),
  easeOut: z.string().default('cubic-bezier(0, 0, 0.2, 1)'),
  easeInOut: z.string().default('cubic-bezier(0.4, 0, 0.2, 1)'),
})
export type MotionEasingScale = z.infer<typeof MotionEasingScaleSchema>

export const MotionSpringPresetSchema = z.object({
  stiffness: z.number(),
  damping: z.number(),
  mass: z.number().default(1),
})
export type MotionSpringPreset = z.infer<typeof MotionSpringPresetSchema>

export const MotionSpringScaleSchema = z.object({
  gentle: MotionSpringPresetSchema,
  standard: MotionSpringPresetSchema,
  snappy: MotionSpringPresetSchema,
})
export type MotionSpringScale = z.infer<typeof MotionSpringScaleSchema>

export const MotionKeyframeSchema = z.object({
  opacity: z.number().optional(),
  scale: z.number().optional(),
  x: z.union([z.number(), z.string()]).optional(),
  y: z.union([z.number(), z.string()]).optional(),
  rotate: z.union([z.number(), z.string()]).optional(),
  filter: z.string().optional(),
})
export type MotionKeyframe = z.infer<typeof MotionKeyframeSchema>

export const MotionSpecificationSchema = z.object({
  name: z.string(),
  componentName: z.string().optional(),
  trigger: z.enum([
    'hover',
    'focus',
    'active',
    'click',
    'mount',
    'unmount',
    'expand',
    'collapse',
    'drag',
  ]),
  initial: MotionKeyframeSchema.optional(),
  animate: MotionKeyframeSchema.optional(),
  exit: MotionKeyframeSchema.optional(),
  duration: z.union([z.string(), z.number()]),
  delay: z.union([z.string(), z.number()]).optional(),
  easing: z.string().default('ease-out'),
  spring: MotionSpringPresetSchema.optional(),
  reducedMotion: z
    .object({
      disabled: z.boolean().default(false),
      fallbackAnimation: MotionKeyframeSchema.optional(),
    })
    .optional(),
})
export type MotionSpecification = z.infer<typeof MotionSpecificationSchema>

export const MotionFoundationsSchema = z.object({
  durations: MotionDurationScaleSchema,
  easings: MotionEasingScaleSchema,
  springs: MotionSpringScaleSchema,
  specifications: z.array(MotionSpecificationSchema).optional(),
})
export type MotionFoundations = z.infer<typeof MotionFoundationsSchema>

