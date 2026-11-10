import type { AgentDefinition, AgentExecutionRequest, AgentExecutionResult } from '../orchestration/agent-contracts'
import { selectComponentsForIntent } from '../component-selector'
import { CANONICAL_COMPONENTS } from '@ds-os/design-core'

export interface ComponentPlannerInput {
  category?: string
  mandatoryCategories?: string[]
  audience?: string[]
}

export class ComponentPlannerAgent implements AgentDefinition<ComponentPlannerInput, string[]> {
  public agentId = 'ComponentPlanner'
  public name = 'Component Planner Agent'
  public description = 'Selects tailored component inventory based on product domain & user intent'
  public requiredInputs = ['category']
  public outputArtifactType = 'components.inventory'
  public timeoutMs = 15000
  public retryCount = 2

  public async execute(
    request: AgentExecutionRequest<ComponentPlannerInput>
  ): Promise<AgentExecutionResult<string[]>> {
    const start = Date.now()
    const domain = request.input?.category || 'SaaS'

    // Use component selector to dynamically pick appropriate inventory
    const selected = selectComponentsForIntent({ domain, productType: domain })
    const componentNames = selected.map((c) => c.name)

    // Ensure baseline components always included
    const mandatory = ['Button', 'Input', 'Card', 'Badge', 'Select', 'Modal', 'Table', 'Toast']
    for (const name of mandatory) {
      if (!componentNames.includes(name)) {
        componentNames.push(name)
      }
    }

    return {
      executionId: request.executionId,
      agentId: this.agentId,
      status: 'completed',
      output: componentNames,
      modelMetadata: {
        provider: 'deterministic-component-selector',
        model: 'domain-inventory-engine',
        latencyMs: Date.now() - start,
      },
    }
  }
}

export const componentPlannerAgent = new ComponentPlannerAgent()
