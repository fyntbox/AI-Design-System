import type { AgentDefinition, AgentExecutionRequest, AgentExecutionResult } from '../orchestration/agent-contracts'
import {
  type ComponentSpecification,
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
} from '@ds-os/design-core'

export interface ComponentArchitectInput {
  foundations: any
  plannedComponents?: string[]
}

export class ComponentArchitectAgent implements AgentDefinition<ComponentArchitectInput, ComponentSpecification[]> {
  public agentId = 'ComponentArchitect'
  public name = 'Component Architect Agent'
  public description = 'Synthesizes complete component specifications, variants, states, and semantic token bindings'
  public requiredInputs = ['foundations', 'plannedComponents']
  public outputArtifactType = 'components.specifications'
  public timeoutMs = 25000
  public retryCount = 2

  public async execute(
    request: AgentExecutionRequest<ComponentArchitectInput>
  ): Promise<AgentExecutionResult<ComponentSpecification[]>> {
    const start = Date.now()
    const planned = request.input?.plannedComponents || []

    const resultSpecs: ComponentSpecification[] = []

    // If planned list provided, map canonical components for each
    if (planned.length > 0) {
      for (const name of planned) {
        const canonical = findCanonicalComponent(name)
        if (canonical) {
          resultSpecs.push(JSON.parse(JSON.stringify(canonical)))
        }
      }
    }

    // Ensure we meet minimum catalogue size (at least 20 components)
    if (resultSpecs.length < 20) {
      for (const comp of CANONICAL_COMPONENTS) {
        if (!resultSpecs.some((c) => c.name.toLowerCase() === comp.name.toLowerCase())) {
          resultSpecs.push(JSON.parse(JSON.stringify(comp)))
        }
      }
    }

    return {
      executionId: request.executionId,
      agentId: this.agentId,
      status: 'completed',
      output: resultSpecs,
      modelMetadata: {
        provider: 'deterministic-design-core',
        model: 'component-catalogue-synthesizer',
        latencyMs: Date.now() - start,
      },
    }
  }
}

export const componentArchitectAgent = new ComponentArchitectAgent()

