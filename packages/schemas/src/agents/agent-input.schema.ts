import { z } from 'zod'

export const AgentExecutionRequestSchema = z.object({
  executionId: z.string(),
  requestId: z.string(),
  designSystemId: z.string(),
  agentId: z.string(),
  input: z.record(z.unknown()),
  contextReferences: z.array(z.string()).default([]),
  schemaVersion: z.string().default('1.0.0'),
  deadline: z.string().optional(),
  constraints: z.array(z.string()).default([]),
})
export type AgentExecutionRequest = z.infer<typeof AgentExecutionRequestSchema>

export const FoundationAgentInputSchema = z.object({
  productIntent: z.record(z.unknown()),
  existingFoundations: z.record(z.unknown()).optional(),
  lockedTokens: z.record(z.unknown()).optional(),
  targetTier: z.enum(['TIER_0_HEURISTIC', 'TIER_1_STANDARD', 'TIER_2_COMPLEX', 'TIER_3_REASONING']).optional(),
})
export type FoundationAgentInput = z.infer<typeof FoundationAgentInputSchema>

