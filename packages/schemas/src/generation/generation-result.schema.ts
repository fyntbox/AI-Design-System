import { z } from 'zod'
import { DesignSystemSpecificationSchema } from '../design-system/design-system.schema'

export const GenerationArtifactsSchema = z.object({
  tokensCss: z.string().optional(),
  tailwindConfig: z.string().optional(),
  dtcgJson: z.string().optional(),
  componentsCount: z.number().int().nonnegative().default(0),
  documentationMarkdown: z.string().optional(),
  motionCss: z.string().optional(),
})
export type GenerationArtifacts = z.infer<typeof GenerationArtifactsSchema>

export const GenerationResultSchema = z.object({
  jobId: z.string(),
  projectId: z.string(),
  version: z.string(),
  specification: DesignSystemSpecificationSchema,
  artifacts: GenerationArtifactsSchema,
  qualityScore: z.number().min(0).max(100),
  generationDurationMs: z.number().nonnegative(),
  completedAt: z.string().default(() => new Date().toISOString()),
})
export type GenerationResult = z.infer<typeof GenerationResultSchema>

