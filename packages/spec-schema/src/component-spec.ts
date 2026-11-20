import { z } from 'zod'

/**
 * 4px Baseline Spatial Grid Value.
 * Strictly enforces that all margins, paddings, gaps, and dimensions
 * adhere to the 4px baseline scale (0, 4, 8, 12, 16, 20, 24, 28, 32, ...).
 */
export const Grid4pxValue = z
  .number()
  .int()
  .min(0)
  .refine((val) => val % 4 === 0, {
    message: 'Value must strictly adhere to the 4px baseline grid scale (divisible by 4)',
  })

/**
 * 4-Directional Padding Geometry.
 * Preserves asymmetric top, right, bottom, and left padding values.
 */
export const FourWayPaddingSchema = z.object({
  top: Grid4pxValue,
  right: Grid4pxValue,
  bottom: Grid4pxValue,
  left: Grid4pxValue,
})

/**
 * WCAG 2.5.5 Touch Target Envelope.
 * Guarantees a minimum 44x44px interactive hit area, independent of the
 * inner visual box dimensions.
 */
export const HitTargetSchema = z.object({
  minWidth: z.number().min(44).default(44),
  minHeight: z.number().min(44).default(44),
  paddingOffset: z.number().default(0),
})

/**
 * Visual Box Specifications.
 * Defines the visible rendered container separate from the hit envelope.
 */
export const VisualBoxSchema = z.object({
  height: z.union([Grid4pxValue, z.literal('auto')]).optional(),
  width: z.union([Grid4pxValue, z.literal('auto'), z.literal('full')]).optional(),
  padding: FourWayPaddingSchema,
  borderRadius: z.string().optional(),
  border: z.string().optional(),
})

export const ComponentStateSpecSchema = z.object({
  name: z.string(),
  styles: z.record(z.string(), z.string()),
  interaction: z.string().optional(),
})

export const ComponentVariantSpecSchema = z.object({
  name: z.string(),
  values: z.array(z.string()),
  default: z.string(),
})

export const AccessibilitySpecSchema = z.object({
  role: z.string(),
  ariaAttributes: z.array(z.string()).default([]),
  keyboardNavigation: z.array(z.string()).default([]),
})

export const CodeConnectSpecSchema = z.object({
  figmaNodeUrl: z.string().optional(),
  componentName: z.string(),
  propsMapping: z.record(z.string(), z.string()).default({}),
})

export const ComponentCategoryEnum = z.enum([
  'actions',
  'forms',
  'navigation',
  'feedback',
  'data-display',
  'layout',
  'overlay',
  'typography',
  'media',
  'utility',
])

/**
 * Authoritative Canonical Component Specification v2.0.
 * Single source of truth across React AST generators, Figma bridge,
 * documentation engine, and MCP tool suites.
 */
export const ComponentSpecV2Schema = z.object({
  $schema: z.string().optional(),
  id: z.string(),
  name: z.string(),
  version: z.literal('2.0.0').default('2.0.0'),
  category: ComponentCategoryEnum,
  description: z.string(),
  visualBox: VisualBoxSchema,
  hitTarget: HitTargetSchema,
  states: z.array(ComponentStateSpecSchema).default([]),
  variants: z.array(ComponentVariantSpecSchema).default([]),
  tokenBindings: z.record(z.string(), z.string()),
  accessibility: AccessibilitySpecSchema,
  codeConnect: CodeConnectSpecSchema.optional(),
  anatomy: z.array(z.string()).optional(),
  props: z.record(z.string(), z.any()).optional(),
  composition: z
    .object({
      allowedChildren: z.array(z.string()).optional(),
      slots: z.record(z.string(), z.string()).optional(),
    })
    .optional(),
})

export type ComponentSpecV2 = z.infer<typeof ComponentSpecV2Schema>
export type FourWayPadding = z.infer<typeof FourWayPaddingSchema>
export type HitTarget = z.infer<typeof HitTargetSchema>
export type VisualBox = z.infer<typeof VisualBoxSchema>
export type ComponentCategory = z.infer<typeof ComponentCategoryEnum>
