import { z } from 'zod'

export const ComponentCategorySchema = z.enum([
  'actions',
  'forms',
  'selection',
  'navigation',
  'feedback',
  'surfaces',
  'overlays',
  'data',
  'layout',
  'advanced',
])
export type ComponentCategory = z.infer<typeof ComponentCategorySchema>

export const LayoutSizingModeSchema = z.enum(['HUG', 'FILL', 'FIXED'])
export type LayoutSizingMode = z.infer<typeof LayoutSizingModeSchema>

export const LayoutDirectionSchema = z.enum(['HORIZONTAL', 'VERTICAL', 'NONE'])
export type LayoutDirection = z.infer<typeof LayoutDirectionSchema>

export const LayoutAlignmentSchema = z.enum(['START', 'CENTER', 'END', 'SPACE_BETWEEN', 'BASELINE'])
export type LayoutAlignment = z.infer<typeof LayoutAlignmentSchema>

export const ComponentPaddingSchema = z.object({
  top: z.number().default(0),
  right: z.number().default(0),
  bottom: z.number().default(0),
  left: z.number().default(0),
})
export type ComponentPadding = z.infer<typeof ComponentPaddingSchema>

export const ComponentDimensionItemSchema = z.object({
  height: z.union([z.number(), z.string()]).optional(),
  minHeight: z.union([z.number(), z.string()]).optional(),
  maxHeight: z.union([z.number(), z.string()]).optional(),
  width: z.union([z.number(), z.string()]).optional(),
  minWidth: z.union([z.number(), z.string()]).optional(),
  maxWidth: z.union([z.number(), z.string()]).optional(),
  padding: ComponentPaddingSchema.optional(),
  paddingX: z.union([z.number(), z.string()]).optional(),
  paddingY: z.union([z.number(), z.string()]).optional(),
  horizontalPadding: z.union([z.number(), z.string()]).optional(),
  verticalPadding: z.union([z.number(), z.string()]).optional(),
  gap: z.number().optional(),
  iconGap: z.union([z.number(), z.string()]).optional(),
  iconSize: z.union([z.number(), z.string()]).optional(),
  fontSize: z.union([z.number(), z.string()]).optional(),
  lineHeight: z.union([z.number(), z.string()]).optional(),
  borderRadius: z.union([z.number(), z.string()]).optional(),
  minimumTargetSize: z.number().optional(),
  horizontalSizing: LayoutSizingModeSchema.optional(),
  verticalSizing: LayoutSizingModeSchema.optional(),
  layoutDirection: LayoutDirectionSchema.optional(),
  primaryAxisAlign: LayoutAlignmentSchema.optional(),
  counterAxisAlign: LayoutAlignmentSchema.optional(),
}).catchall(z.union([z.number(), z.string(), z.record(z.unknown()), z.array(z.unknown())]))
export type ComponentDimensionItem = z.infer<typeof ComponentDimensionItemSchema>

export const ComponentAnatomySchema = z.object({
  container: z.string().optional(),
  content: z.string().optional(),
  icon: z.string().optional(),
  label: z.string().optional(),
  supportingText: z.string().optional(),
  leadingElement: z.string().optional(),
  trailingElement: z.string().optional(),
  elements: z.array(z.string()).optional(),
  subcomponents: z.array(z.string()).optional(),
  slots: z.array(z.string()).optional(),
  layoutMode: LayoutDirectionSchema.optional(),
  primaryAlign: LayoutAlignmentSchema.optional(),
  counterAlign: LayoutAlignmentSchema.optional(),
}).catchall(z.union([z.string(), z.array(z.string()), z.unknown()]))
export type ComponentAnatomy = z.infer<typeof ComponentAnatomySchema>

export const FigmaComponentMappingSchema = z.object({
  componentKey: z.string().optional(),
  componentSetKey: z.string().optional(),
  componentSetId: z.string().optional(),
  nodeId: z.string().optional(),
  lastSyncedAt: z.string().optional(),
  checksum: z.string().optional(),
  status: z.enum(['SYNCED', 'MODIFIED', 'CONFLICT', 'UNPUBLISHED']).default('UNPUBLISHED'),
  propertyMappings: z.record(z.string(), z.string()).optional(),
  variantMappings: z.record(z.string(), z.record(z.string(), z.string())).optional(),
}).catchall(z.unknown())
export type FigmaComponentMapping = z.infer<typeof FigmaComponentMappingSchema>

export const ComponentAccessibilitySchema = z.object({
  role: z.string().optional(),
  keyboardInteractions: z.array(z.string()).optional(),
  keyboardNavigation: z.array(z.string()).optional(),
  ariaAttributes: z.union([z.record(z.string(), z.string()), z.array(z.string())]).optional(),
  focusGuidance: z.string().optional(),
  minimumTargetSize: z.number().default(44).optional(),
  keyboardAccessible: z.boolean().default(true).optional(),
  visibleFocus: z.boolean().default(true).optional(),
  contrastRequirement: z.string().default('WCAG AA (4.5:1)').optional(),
})
export type ComponentAccessibility = z.infer<typeof ComponentAccessibilitySchema>

export const SpecificationStatusSchema = z.enum(['draft', 'validated', 'approved', 'deprecated'])
export type SpecificationStatus = z.infer<typeof SpecificationStatusSchema>

export const ReactStatusSchema = z.enum(['not-implemented', 'in-progress', 'implemented', 'tested', 'production-ready', 'planned-next-release'])
export type ReactStatus = z.infer<typeof ReactStatusSchema>

export const FigmaStatusSchema = z.enum(['not-supported', 'ready', 'publishing', 'published', 'out-of-sync', 'failed'])
export type FigmaStatus = z.infer<typeof FigmaStatusSchema>

export const DocumentationStatusSchema = z.enum(['not-generated', 'generated', 'validated', 'out-of-sync'])
export type DocumentationStatus = z.infer<typeof DocumentationStatusSchema>

export const ComponentLifecycleSchema = z.object({
  specificationStatus: SpecificationStatusSchema.default('approved'),
  reactStatus: ReactStatusSchema.default('not-implemented'),
  figmaStatus: FigmaStatusSchema.default('ready'),
  documentationStatus: DocumentationStatusSchema.default('generated'),
})
export type ComponentLifecycle = z.infer<typeof ComponentLifecycleSchema>

export const ComponentIconSpecificationSchema = z.object({
  size: z.number().default(16).optional(),
  gap: z.number().default(8).optional(),
  leading: z.boolean().default(true).optional(),
  trailing: z.boolean().default(false).optional(),
})
export type ComponentIconSpecification = z.infer<typeof ComponentIconSpecificationSchema>

export const ComponentSpecificationSchema = z.object({
  id: z.string().optional(),
  stableId: z.string().optional(),
  name: z.string(),
  namespace: z.enum(['core', 'extended']).optional(),
  aliases: z.array(z.string()).optional(),
  canonicalParentId: z.string().optional(),
  lifecycle: ComponentLifecycleSchema.optional(),
  description: z.string().optional(),
  category: ComponentCategorySchema,
  layoutMode: LayoutDirectionSchema.optional(),
  variants: z.array(z.string()),
  sizes: z.array(z.string()),
  states: z.array(z.string()),
  anatomy: ComponentAnatomySchema.optional(),
  dimensions: z.record(z.string(), ComponentDimensionItemSchema).optional(),
  icon: ComponentIconSpecificationSchema.optional(),
  tokens: z.record(z.string(), z.string()).optional(), // Token paths e.g. "color/action/primary"
  accessibility: ComponentAccessibilitySchema.optional(),
  dependencies: z.array(z.string()).optional(),
  usageGuidelines: z
    .object({
      do: z.array(z.string()).optional(),
      dont: z.array(z.string()).optional(),
    })
    .optional(),
  motion: z
    .object({
      duration: z.union([z.number(), z.string()]).optional(),
      easing: z.string().optional(),
    })
    .optional(),
  codeOutput: z
    .object({
      react: z.string().optional(),
      html: z.string().optional(),
      css: z.string().optional(),
      types: z.string().optional(),
      tailwind: z.string().optional(),
    })
    .optional(),
  figmaMetadata: z
    .object({
      nodeId: z.string().optional(),
      componentSetId: z.string().optional(),
      fileKey: z.string().optional(),
      url: z.string().optional(),
    })
    .optional(),
  figmaMapping: FigmaComponentMappingSchema.optional(),
})
export type ComponentSpecification = z.infer<typeof ComponentSpecificationSchema>
