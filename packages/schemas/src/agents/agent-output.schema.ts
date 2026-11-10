import { z } from 'zod'

export const AgentExecutionStatusSchema = z.enum([
  'completed',
  'failed',
  'needs_clarification',
  'needs_refinement',
])
export type AgentExecutionStatus = z.infer<typeof AgentExecutionStatusSchema>

export const AgentErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  field: z.string().optional(),
  recoverable: z.boolean().default(false),
})
export type AgentError = z.infer<typeof AgentErrorSchema>

export const AgentModelMetadataSchema = z.object({
  provider: z.string(),
  model: z.string(),
  latencyMs: z.number().nonnegative(),
  inputTokens: z.number().int().nonnegative().optional(),
  outputTokens: z.number().int().nonnegative().optional(),
  estimatedCostUsd: z.number().nonnegative().optional(),
})
export type AgentModelMetadata = z.infer<typeof AgentModelMetadataSchema>

export const AgentExecutionResultSchema = z.object({
  executionId: z.string(),
  agentId: z.string(),
  status: AgentExecutionStatusSchema,
  output: z.record(z.unknown()).optional(),
  errors: z.array(AgentErrorSchema).optional(),
  warnings: z.array(z.string()).optional(),
  sourceReferences: z.array(z.string()).optional(),
  modelMetadata: AgentModelMetadataSchema.optional(),
})
export type AgentExecutionResult = z.infer<typeof AgentExecutionResultSchema>

