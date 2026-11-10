import type {
  AgentExecutionRequest,
  FoundationAgentInput,
  AgentExecutionStatus,
  AgentError,
  AgentModelMetadata,
  AgentExecutionResult,
  ValidationSeverity,
  ValidationLayer,
  ValidationIssue,
  ValidationReport,
} from '@dso/schemas'

export type {
  AgentExecutionRequest,
  FoundationAgentInput,
  AgentExecutionStatus,
  AgentError,
  AgentModelMetadata,
  AgentExecutionResult,
  ValidationSeverity,
  ValidationLayer,
  ValidationIssue,
  ValidationReport,
}

export interface AgentContext {
  designSystemId: string
  requestId: string
  version: string
  tokensSubset?: Record<string, any>
  componentsSubset?: Record<string, any>
}

