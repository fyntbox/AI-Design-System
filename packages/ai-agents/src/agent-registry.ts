import type { AgentDefinition } from './agent-contracts'

export class AgentRegistry {
  private agents = new Map<string, AgentDefinition>()

  public register<TInput = any, TOutput = any>(agent: AgentDefinition<TInput, TOutput>): void {
    if (this.agents.has(agent.agentId)) {
      console.warn(`[AgentRegistry] Overwriting existing agent registration: ${agent.agentId}`)
    }
    this.agents.set(agent.agentId, agent as any)
  }

  public get<TInput = any, TOutput = any>(agentId: string): AgentDefinition<TInput, TOutput> | undefined {
    return this.agents.get(agentId) as AgentDefinition<TInput, TOutput> | undefined
  }

  public has(agentId: string): boolean {
    return this.agents.has(agentId)
  }

  public list(): AgentDefinition[] {
    return Array.from(this.agents.values())
  }

  public clear(): void {
    this.agents.clear()
  }
}

export const globalAgentRegistry = new AgentRegistry()

