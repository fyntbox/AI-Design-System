export type AgentExecutionStatus =
  | 'completed'
  | 'failed'
  | 'needs_clarification'
  | 'needs_refinement'

export interface AgentError {
  code: string
  message: string
  field?: string
  recoverable: boolean
}

export interface AgentExecutionRequest<TInput = any> {
  executionId: string
  requestId: string
  designSystemId: string
  agentId: string
  input: TInput
  contextReferences: string[]
  schemaVersion: string
  deadline: string
  constraints: string[]
}

export interface AgentModelMetadata {
  provider: string
  model: string
  latencyMs: number
  inputTokens?: number
  outputTokens?: number
  estimatedCostUsd?: number
}

export interface AgentExecutionResult<TOutput = any> {
  executionId: string
  agentId: string
  status: AgentExecutionStatus
  output?: TOutput
  errors?: AgentError[]
  warnings?: string[]
  sourceReferences?: string[]
  modelMetadata?: AgentModelMetadata
}

export interface AgentDefinition<TInput = any, TOutput = any> {
  agentId: string
  name: string
  description: string
  requiredInputs: string[]
  outputArtifactType: string
  timeoutMs: number
  retryCount: number
  execute: (request: AgentExecutionRequest<TInput>) => Promise<AgentExecutionResult<TOutput>>
}

