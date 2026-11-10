import { globalAgentRegistry } from './agent-registry'
import { colorArchitectAgent } from './color.agent'
import { typographyArchitectAgent } from './typography.agent'
import { layoutArchitectAgent } from './layout.agent'
import { motionArchitectAgent } from './motion.agent'
import { componentPlannerAgent } from './component-planner.agent'
import { themeArchitectAgent } from './theme.agent'
import { componentArchitectAgent } from './component-architect.agent'
import { codeGeneratorAgent } from './code-generator.agent'

export * from './agent-contracts'
export * from './agent-registry'
export * from './color.agent'
export * from './typography.agent'
export * from './layout.agent'
export * from './motion.agent'
export * from './component-planner.agent'
export * from './theme.agent'
export * from './component-architect.agent'
export * from './code-generator.agent'

/**
 * Automatically registers all specialized generation agents in the global registry
 */
export function registerAllSpecializedAgents(): void {
  globalAgentRegistry.register(colorArchitectAgent)
  globalAgentRegistry.register(typographyArchitectAgent)
  globalAgentRegistry.register(layoutArchitectAgent)
  globalAgentRegistry.register(motionArchitectAgent)
  globalAgentRegistry.register(componentPlannerAgent)
  globalAgentRegistry.register(themeArchitectAgent)
  globalAgentRegistry.register(componentArchitectAgent)
  globalAgentRegistry.register(codeGeneratorAgent)
}

// Auto-register on module load
registerAllSpecializedAgents()

