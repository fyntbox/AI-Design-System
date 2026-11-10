import type { AgentDefinition, AgentExecutionRequest, AgentExecutionResult } from '../orchestration/agent-contracts'
import {
  generateSpacingScale,
  generateRadiusScale,
  generateGridTokens,
} from '@ds-os/design-tokens'

export interface LayoutAgentInput {
  density?: 'compact' | 'comfortable' | 'spacious'
  shapeLanguage?: 'sharp' | 'rounded' | 'pill'
  category?: string
}

export class LayoutArchitectAgent implements AgentDefinition<LayoutAgentInput, any> {
  public agentId = 'LayoutArchitect'
  public name = 'Layout Architect Agent'
  public description = 'Generates 4px spacing scale, responsive grids, and shape radii'
  public requiredInputs = ['density', 'shapeLanguage']
  public outputArtifactType = 'foundation.layout'
  public timeoutMs = 15000
  public retryCount = 2

  public async execute(
    request: AgentExecutionRequest<LayoutAgentInput>
  ): Promise<AgentExecutionResult<any>> {
    const start = Date.now()
    const shape = request.input?.shapeLanguage || 'rounded'

    const spacing = generateSpacingScale()
    const radius = generateRadiusScale(shape)
    const grids = generateGridTokens()

    const output = {
      spacing,
      radius,
      grids,
    }

    return {
      executionId: request.executionId,
      agentId: this.agentId,
      status: 'completed',
      output,
      modelMetadata: {
        provider: 'deterministic-design-tokens',
        model: 'grid-spacing-engine',
        latencyMs: Date.now() - start,
      },
    }
  }
}

export const layoutArchitectAgent = new LayoutArchitectAgent()

