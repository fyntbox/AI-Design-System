import type { DesignIntent } from '../intent/intent-analyzer'
import type { DesignStrategy } from './design-strategy'
import { computeSpecificationHash } from '@ds-os/design-core'

export interface BlueprintTaskDependency {
  taskId: string
  taskName: string
  agentName: string
  dependsOn: string[]
  concurrencyGroup: 'sequential' | 'parallel_foundations' | 'dependent_synthesis' | 'multi_agent_review' | 'publication'
}

export interface DesignSystemBlueprint {
  id: string
  requestId: string
  version: number
  intent: DesignIntent
  strategy: DesignStrategy
  scope: {
    foundations: string[]
    themes: string[]
    components: string[]
    patterns: string[]
  }
  constraints: {
    mandatory: string[]
    preferred: string[]
    prohibited: string[]
  }
  dependencies: BlueprintTaskDependency[]
  generationPolicy: {
    qualityLevel: 'standard' | 'high'
    allowAssumptions: boolean
    requireApproval: boolean
    targetContrastRatio: number
  }
  sourceHash: string
  createdAt: string
}

export interface BlueprintValidationResult {
  valid: boolean
  score: number // 0 - 100
  errors: string[]
  warnings: string[]
  checkedRulesCount: number
}

/**
 * Standard Task Dependency Graph for Design System Generation
 */
export const STANDARD_BLUEPRINT_DEPENDENCIES: BlueprintTaskDependency[] = [
  // Stage 1: Sequential Requirements
  { taskId: 'task-intent', taskName: 'Intent Analysis', agentName: 'IntentAnalyzer', dependsOn: [], concurrencyGroup: 'sequential' },
  { taskId: 'task-strategy', taskName: 'Design Strategy', agentName: 'DesignStrategist', dependsOn: ['task-intent'], concurrencyGroup: 'sequential' },
  { taskId: 'task-blueprint', taskName: 'Blueprint Contract', agentName: 'BlueprintArchitect', dependsOn: ['task-strategy'], concurrencyGroup: 'sequential' },

  // Stage 2: Parallel Foundations
  { taskId: 'task-color', taskName: 'Color Foundations', agentName: 'ColorArchitect', dependsOn: ['task-blueprint'], concurrencyGroup: 'parallel_foundations' },
  { taskId: 'task-typography', taskName: 'Typography Scale', agentName: 'TypographyArchitect', dependsOn: ['task-blueprint'], concurrencyGroup: 'parallel_foundations' },
  { taskId: 'task-layout', taskName: 'Spacing & Grid', agentName: 'LayoutArchitect', dependsOn: ['task-blueprint'], concurrencyGroup: 'parallel_foundations' },
  { taskId: 'task-motion', taskName: 'Motion Foundations', agentName: 'MotionArchitect', dependsOn: ['task-blueprint'], concurrencyGroup: 'parallel_foundations' },
  { taskId: 'task-comp-plan', taskName: 'Component Plan', agentName: 'ComponentPlanner', dependsOn: ['task-blueprint'], concurrencyGroup: 'parallel_foundations' },

  // Stage 3: Dependent Synthesis
  { taskId: 'task-themes', taskName: 'Theme Inversion & WCAG AA/AAA', agentName: 'ThemeArchitect', dependsOn: ['task-color'], concurrencyGroup: 'dependent_synthesis' },
  { taskId: 'task-comp-spec', taskName: 'Component Specifications', agentName: 'ComponentArchitect', dependsOn: ['task-color', 'task-typography', 'task-layout', 'task-themes', 'task-comp-plan'], concurrencyGroup: 'dependent_synthesis' },
  { taskId: 'task-code-gen', taskName: 'React + Tailwind Code Generation', agentName: 'CodeGenerator', dependsOn: ['task-comp-spec'], concurrencyGroup: 'dependent_synthesis' },

  // Stage 4: Multi-Agent Independent Review
  { taskId: 'task-audit-design', taskName: 'Design Quality Audit', agentName: 'DesignAuditor', dependsOn: ['task-code-gen'], concurrencyGroup: 'multi_agent_review' },
  { taskId: 'task-audit-a11y', taskName: 'Accessibility Audit', agentName: 'AccessibilityAuditor', dependsOn: ['task-code-gen'], concurrencyGroup: 'multi_agent_review' },
  { taskId: 'task-audit-tech', taskName: 'Technical Code Audit', agentName: 'TechnicalAuditor', dependsOn: ['task-code-gen'], concurrencyGroup: 'multi_agent_review' },
  { taskId: 'task-audit-req', taskName: 'Brief Requirement Audit', agentName: 'RequirementAuditor', dependsOn: ['task-code-gen'], concurrencyGroup: 'multi_agent_review' },

  // Stage 5: Multi-Channel Publication
  { taskId: 'task-pub-preview', taskName: 'Interactive Web Preview', agentName: 'PreviewPublisher', dependsOn: ['task-audit-design', 'task-audit-a11y', 'task-audit-tech', 'task-audit-req'], concurrencyGroup: 'publication' },
  { taskId: 'task-pub-figma', taskName: 'Figma 11-Page Native Library', agentName: 'FigmaPublisher', dependsOn: ['task-audit-design', 'task-audit-a11y'], concurrencyGroup: 'publication' },
  { taskId: 'task-pub-mcp', taskName: 'MCP Server Resource Registration', agentName: 'McpPublisher', dependsOn: ['task-audit-tech'], concurrencyGroup: 'publication' },
]

/**
 * Builds a validated DesignSystemBlueprint contract from validated intent and strategy.
 */
export function buildDesignSystemBlueprint(
  intent: DesignIntent,
  strategy: DesignStrategy
): DesignSystemBlueprint {
  const id = `blueprint_${intent.requestId}`
  const targetContrastRatio = intent.technicalRequirements.accessibility.value === 'WCAG_AAA' ? 7.0 : 4.5

  const scope = {
    foundations: strategy.systemScope.foundations,
    themes: strategy.systemScope.themes,
    components: Array.from(new Set([
      ...intent.functionalRequirements.mandatoryComponents.value,
      ...intent.functionalRequirements.recommendedComponents.value,
    ])),
    patterns: strategy.systemScope.patterns,
  }

  const constraints = {
    mandatory: intent.constraints.mandatory,
    preferred: intent.constraints.preferred,
    prohibited: intent.constraints.prohibited,
  }

  const blueprintData = {
    id,
    requestId: intent.requestId,
    version: 1,
    intent,
    strategy,
    scope,
    constraints,
    dependencies: STANDARD_BLUEPRINT_DEPENDENCIES,
    generationPolicy: {
      qualityLevel: 'high' as const,
      allowAssumptions: true,
      requireApproval: true,
      targetContrastRatio,
    },
    createdAt: new Date().toISOString(),
  }

  const sourceHash = computeSpecificationHash(blueprintData as any)

  return {
    ...blueprintData,
    sourceHash,
  }
}

/**
 * Deterministically validates a blueprint contract before any foundation generator agent executes.
 */
export function validateBlueprint(blueprint: DesignSystemBlueprint): BlueprintValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  let checkedRulesCount = 0

  // Rule 1: Mandatory user constraints preserved
  checkedRulesCount++
  if (blueprint.intent.constraints.mandatory.length > 0) {
    for (const rule of blueprint.intent.constraints.mandatory) {
      if (!blueprint.constraints.mandatory.includes(rule)) {
        errors.push(`Critical: Mandatory user constraint was dropped: "${rule}"`)
      }
    }
  }

  // Rule 2: Explicit primary color preserved
  checkedRulesCount++
  const explicitColor = blueprint.intent.visualDirection.primaryColor.value
  if (blueprint.intent.visualDirection.primaryColor.classification === 'explicit' && explicitColor) {
    const colorDecision = blueprint.strategy.decisions.find((d) => d.category === 'color')
    if (!colorDecision || !colorDecision.decision.includes(explicitColor)) {
      errors.push(`Critical: Explicit brand primary color anchor "${explicitColor}" not reflected in strategy decision`)
    }
  }

  // Rule 3: Valid theme scope
  checkedRulesCount++
  if (!blueprint.scope.themes || blueprint.scope.themes.length === 0) {
    errors.push('Critical: Blueprint contains zero themes in scope')
  } else {
    for (const t of blueprint.scope.themes) {
      if (t !== 'light' && t !== 'dark') {
        warnings.push(`Non-standard theme mode in scope: ${t}`)
      }
    }
  }

  // Rule 4: Component category coverage
  checkedRulesCount++
  const compCount = blueprint.scope.components.length
  if (compCount < 4) {
    errors.push(`Critical: Component scope too narrow (${compCount} components, minimum 4 required)`)
  }

  // Rule 5: Task dependency graph validity
  checkedRulesCount++
  const taskIds = new Set(blueprint.dependencies.map((d) => d.taskId))
  for (const dep of blueprint.dependencies) {
    for (const parentId of dep.dependsOn) {
      if (!taskIds.has(parentId)) {
        errors.push(`Critical: Dependency task "${parentId}" required by "${dep.taskId}" does not exist in graph`)
      }
    }
  }

  // Rule 6: No unresolved contradictions
  checkedRulesCount++
  const unresolvedConflicts = blueprint.intent.conflicts.filter((c) =>
    c.reason.toLowerCase().includes('contradiction')
  )
  if (unresolvedConflicts.length > 0 && unresolvedConflicts[0]) {
    errors.push(`Critical: Unresolved contradiction present: ${unresolvedConflicts[0].reason}`)
  }

  // Score calculation
  const totalScore = Math.max(0, 100 - errors.length * 25 - warnings.length * 5)
  const valid = errors.length === 0

  return {
    valid,
    score: totalScore,
    errors,
    warnings,
    checkedRulesCount,
  }
}
