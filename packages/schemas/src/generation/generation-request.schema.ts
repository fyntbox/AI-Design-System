import { z } from 'zod'

export const RequirementClassificationSchema = z.enum([
  'explicit',
  'inferred',
  'recommended',
  'unknown',
  'conflicting',
  'prohibited',
])
export type RequirementClassification = z.infer<typeof RequirementClassificationSchema>

export const ClassifiedFieldSchema = <T extends z.ZodTypeAny>(valueSchema: T) =>
  z.object({
    value: valueSchema,
    classification: RequirementClassificationSchema,
    confidence: z.number().min(0).max(1),
    reasoning: z.string().optional(),
  })

export const ProductIntentSchema = z.object({
  requestId: z.string().default(() => `req_${Date.now()}`),
  product: z.object({
    name: ClassifiedFieldSchema(z.string()),
    category: ClassifiedFieldSchema(z.string()),
    purpose: ClassifiedFieldSchema(z.string()),
    platform: ClassifiedFieldSchema(z.array(z.string())),
    maturity: ClassifiedFieldSchema(z.string()),
  }),
  audience: z.object({
    primary: ClassifiedFieldSchema(z.array(z.string())),
    secondary: ClassifiedFieldSchema(z.array(z.string())).optional(),
    experienceLevel: ClassifiedFieldSchema(z.enum(['beginner', 'intermediate', 'expert'])).optional(),
    expectations: ClassifiedFieldSchema(z.array(z.string())).optional(),
  }),
  brand: z.object({
    personality: ClassifiedFieldSchema(z.array(z.string())),
    emotionalAttributes: ClassifiedFieldSchema(z.array(z.string())).optional(),
    positioning: ClassifiedFieldSchema(z.string()).optional(),
  }),
  visualDirection: z.object({
    aesthetic: ClassifiedFieldSchema(z.array(z.string())),
    minimalism: ClassifiedFieldSchema(z.enum(['high', 'moderate', 'low'])),
    density: ClassifiedFieldSchema(z.enum(['compact', 'comfortable', 'spacious'])),
    primaryColor: ClassifiedFieldSchema(z.string().optional()).optional(),
    secondaryColor: ClassifiedFieldSchema(z.string().optional()).optional(),
    typographyMood: ClassifiedFieldSchema(z.string()).optional(),
    shapeLanguage: ClassifiedFieldSchema(z.enum(['sharp', 'rounded', 'pill'])).optional(),
  }),
  functionalRequirements: z.object({
    mandatoryCategories: ClassifiedFieldSchema(z.array(z.string())),
    mandatoryComponents: ClassifiedFieldSchema(z.array(z.string())),
    recommendedComponents: ClassifiedFieldSchema(z.array(z.string())).optional(),
    patterns: ClassifiedFieldSchema(z.array(z.string())).optional(),
    responsive: ClassifiedFieldSchema(z.boolean()).optional(),
    themes: ClassifiedFieldSchema(z.array(z.enum(['light', 'dark']))),
  }),
  technicalRequirements: z.object({
    framework: ClassifiedFieldSchema(z.string()),
    styling: ClassifiedFieldSchema(z.string()),
    animationRuntime: ClassifiedFieldSchema(z.string()).optional(),
    accessibility: ClassifiedFieldSchema(z.enum(['WCAG_AA', 'WCAG_AAA'])),
  }),
})
export type ProductIntent = z.infer<typeof ProductIntentSchema>

export const StrategyPrincipleSchema = z.object({
  title: z.string(),
  description: z.string(),
  rationale: z.string().optional(),
})
export type StrategyPrinciple = z.infer<typeof StrategyPrincipleSchema>

export const StrategyBlueprintSchema = z.object({
  id: z.string(),
  name: z.string(),
  summary: z.string(),
  principles: z.array(StrategyPrincipleSchema),
  tokensPlanned: z.number().int().nonnegative(),
  componentsPlanned: z.number().int().nonnegative(),
  themesPlanned: z.array(z.string()),
  phases: z.array(
    z.object({
      order: z.number(),
      name: z.string(),
      description: z.string(),
      agents: z.array(z.string()),
    })
  ),
  estimatedTimeMs: z.number().optional(),
})
export type StrategyBlueprint = z.infer<typeof StrategyBlueprintSchema>

export const GenerationRequestSchema = z.object({
  projectId: z.string(),
  prompt: z.string().min(1, 'Prompt is required'),
  brandAnchors: z
    .object({
      primaryHex: z.string().optional(),
      secondaryHex: z.string().optional(),
      fontFamily: z.string().optional(),
    })
    .optional(),
  intent: ProductIntentSchema.optional(),
  blueprint: StrategyBlueprintSchema.optional(),
  autoApprove: z.boolean().default(false),
})
export type GenerationRequest = z.infer<typeof GenerationRequestSchema>

