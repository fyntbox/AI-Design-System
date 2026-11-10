import { z } from 'zod'

export const GenerationStageSchema = z.enum([
  'INTENT_ANALYSIS',
  'STRATEGY_SYNTHESIS',
  'BLUEPRINT_APPROVAL',
  'FOUNDATION_GENERATION',
  'COMPONENT_GENERATION',
  'VALIDATION_AUDIT',
  'REFINEMENT_REPAIR',
  'COMPLETED',
  'FAILED',
])
export type GenerationStage = z.infer<typeof GenerationStageSchema>

export const GenerationStatusSchema = z.enum([
  'QUEUED',
  'RUNNING',
  'PAUSED_FOR_USER',
  'SUCCEEDED',
  'FAILED',
  'CANCELLED',
])
export type GenerationStatus = z.infer<typeof GenerationStatusSchema>

export const GenerationJobEventSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  stage: GenerationStageSchema,
  message: z.string(),
  agentId: z.string().optional(),
  level: z.enum(['INFO', 'WARN', 'ERROR', 'SUCCESS']).default('INFO'),
  data: z.record(z.unknown()).optional(),
  timestamp: z.string().default(() => new Date().toISOString()),
})
export type GenerationJobEvent = z.infer<typeof GenerationJobEventSchema>

export const GenerationJobSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  status: GenerationStatusSchema,
  stage: GenerationStageSchema,
  progress: z.number().min(0).max(100).default(0),
  activeAgent: z.string().optional(),
  events: z.array(GenerationJobEventSchema).default([]),
  error: z.string().optional(),
  createdAt: z.string().default(() => new Date().toISOString()),
  updatedAt: z.string().default(() => new Date().toISOString()),
})
export type GenerationJob = z.infer<typeof GenerationJobSchema>

