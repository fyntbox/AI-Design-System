import { z } from 'zod'

export const ComponentCategorySchema = z.enum([
  'actions',
  'forms',
  'feedback',
  'surfaces',
  'navigation',
  'data',
])
export type ComponentCategory = z.infer<typeof ComponentCategorySchema>

export const ComponentDimensionItemSchema = z.object({
  height: z.union([z.number(), z.string()]).optional(),
  minHeight: z.union([z.number(), z.string()]).optional(),
  paddingX: z.union([z.number(), z.string()]).optional(),
  paddingY: z.union([z.number(), z.string()]).optional(),
  iconGap: z.union([z.number(), z.string()]).optional(),
  fontSize: z.string().optional(),
  borderRadius: z.string().optional(),
})
export type ComponentDimensionItem = z.infer<typeof ComponentDimensionItemSchema>

export const ComponentAnatomySchema = z.object({
  container: z.string().optional(),
  content: z.string().optional(),
  icon: z.string().optional(),
  label: z.string().optional(),
  supportingText: z.string().optional(),
  leadingElement: z.string().optional(),
  trailingElement: z.string().optional(),
})
export type ComponentAnatomy = z.infer<typeof ComponentAnatomySchema>

export const ComponentAccessibilitySchema = z.object({
  role: z.string().optional(),
  keyboardInteractions: z.array(z.string()).optional(),
  ariaAttributes: z.record(z.string(), z.string()).optional(),
  focusGuidance: z.string().optional(),
})
export type ComponentAccessibility = z.infer<typeof ComponentAccessibilitySchema>

export const ComponentSpecificationSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  category: ComponentCategorySchema,
  variants: z.array(z.string()),
  sizes: z.array(z.string()),
  states: z.array(z.string()),
  anatomy: ComponentAnatomySchema.optional(),
  dimensions: z.record(z.string(), ComponentDimensionItemSchema).optional(),
  tokens: z.record(z.string(), z.string()).optional(), // Token paths e.g. "color/action/primary"
  accessibility: ComponentAccessibilitySchema.optional(),
  motion: z
    .object({
      duration: z.union([z.number(), z.string()]).optional(),
      easing: z.string().optional(),
    })
    .optional(),
  codeOutput: z
    .object({
      react: z.string().optional(),
      types: z.string().optional(),
      tailwind: z.string().optional(),
    })
    .optional(),
  figmaMetadata: z
    .object({
      nodeId: z.string().optional(),
      componentSetId: z.string().optional(),
    })
    .optional(),
})
export type ComponentSpecification = z.infer<typeof ComponentSpecificationSchema>

