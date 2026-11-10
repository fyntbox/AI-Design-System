import {
  type DesignSystemSpecification,
  type ComponentSpecification,
  CANONICAL_COMPONENTS,
  getContrastRatio,
} from '@ds-os/design-core'
import { normalizeDesignInput, type DesignInputManifest } from '../intent/input-normalizer'
import { analyzeDesignIntent, type DesignIntent } from '../intent/intent-analyzer'
import { recordClarificationAnswers } from '../intent/clarification-engine'
import { createDesignStrategy, type DesignStrategy } from '../strategy/design-strategy'
import {
  buildDesignSystemBlueprint,
  validateBlueprint,
  type DesignSystemBlueprint,
} from '../strategy/blueprint-builder'
import { WorkflowStateMachine, type GenerationStatus } from './workflow-state'
import { ScopedContextManager } from './context-manager'
import { TaskScheduler, type ScheduledTaskState } from './task-scheduler'
import '../agents' // Ensure all specialized agents are registered
import { globalAgentRegistry } from './agent-registry'
import { qualityGateEngine, type QualityGateReport } from '../quality/quality-gates'
import { refinementController, type RefinementResult } from '../quality/refinement-controller'
import { checkpointStore } from '../performance/checkpoint-store'
import { unifiedPublisher, type PublishResult } from '../publishing/unified-publisher'

export interface MasterWorkflowInput {
  requestId?: string
  projectName: string
  description: string
  framework?: string
  platform?: string
  blueprintId?: string
  density?: 'compact' | 'comfortable' | 'spacious'
  shapeLanguage?: 'sharp' | 'rounded' | 'pill'
  themePreference?: 'light' | 'dark' | 'both'
  clarificationAnswers?: Record<string, string>
  onProgress?: (stage: string, progress: number, message: string) => void
}

export interface MasterWorkflowResult {
  specification: DesignSystemSpecification
  manifest: DesignInputManifest
  intent: DesignIntent
  strategy: DesignStrategy
  blueprint: DesignSystemBlueprint
  qualityReport: QualityGateReport
  refinementResult?: RefinementResult
  publishResult?: PublishResult
  stateMachine: WorkflowStateMachine
  taskStates: ScheduledTaskState[]
  executionMetrics: {
    totalDurationMs: number
    stageDurationsMs: Record<string, number>
    tasksCompleted: number
    tasksFailed: number
  }
}

/**
 * Master Orchestrator: State-Driven Multi-Agent Execution Pipeline (Phases 1 to 6)
 * Executes Stage 1 (Sequential Intent/Blueprint), Stage 2 (Parallel Foundations),
 * Stage 3 (Dependent Themes & Components), Stage 4 (Quality Gates & Targeted Refinement),
 * and Stage 5 (Canonical Assembly & Persistence Checkpoint).
 */
export async function executeDesignSystemWorkflow(
  input: MasterWorkflowInput
): Promise<MasterWorkflowResult> {
  const overallStart = Date.now()
  const stageDurations: Record<string, number> = {}

  const notify = (stage: string, progress: number, msg: string) => {
    input.onProgress?.(stage, progress, msg)
  }

  const generationId = input.requestId || `gen_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`
  const stateMachine = new WorkflowStateMachine(generationId, 'created')

  // ==========================================
  // STAGE 1: SEQUENTIAL REQUIREMENTS
  // ==========================================
  // 1.1 Normalizing
  const tNormStart = Date.now()
  stateMachine.transitionTo('normalizing', 'Normalizing input manifest')
  notify('intent_analysis', 12, 'Normalizing requirements & domain directives...')

  const manifest = normalizeDesignInput({
    rawPrompt: input.description,
    projectName: input.projectName,
    platform: (input.platform as any) || 'web',
    framework: input.framework || 'react',
    themePreference: input.themePreference,
  })
  stageDurations['normalizing'] = Date.now() - tNormStart

  // 1.2 Intent Analysis
  const tIntentStart = Date.now()
  stateMachine.transitionTo('analyzing_intent', 'Extracting structured intent with confidence tags')
  notify('intent_analysis', 22, 'Extracting structured intent & domain personality...')

  let intent = await analyzeDesignIntent(manifest)

  // Apply clarification answers if provided
  if (input.clarificationAnswers && Object.keys(input.clarificationAnswers).length > 0) {
    intent = recordClarificationAnswers(manifest.requestId, input.clarificationAnswers, intent)
  }

  // Apply user-approved overrides from Step 2 review if provided
  if (input.density) {
    intent.visualDirection.density.value = input.density
    intent.visualDirection.density.classification = 'explicit'
  }
  if (input.shapeLanguage) {
    intent.visualDirection.shapeLanguage.value = input.shapeLanguage
    intent.visualDirection.shapeLanguage.classification = 'explicit'
  }
  if (input.themePreference) {
    const modes = input.themePreference === 'light' ? ['light'] : input.themePreference === 'dark' ? ['dark'] : ['light', 'dark']
    intent.functionalRequirements.themes.value = modes as any
  }
  stageDurations['intent_analysis'] = Date.now() - tIntentStart

  // 1.3 Design Strategy
  const tStratStart = Date.now()
  stateMachine.transitionTo('creating_strategy', 'Synthesizing visual direction and brand strategy')
  notify('brand_strategy', 35, 'Defining visual strategy & design principles...')

  const strategy = await createDesignStrategy(intent)
  stageDurations['creating_strategy'] = Date.now() - tStratStart

  // 1.4 Blueprint Contract
  const tBlueStart = Date.now()
  stateMachine.transitionTo('building_blueprint', 'Assembling immutable blueprint contract')
  notify('brand_strategy', 45, 'Compiling blueprint contract & validating dependency graph...')

  const blueprint = buildDesignSystemBlueprint(intent, strategy)
  const validation = validateBlueprint(blueprint)

  if (!validation.valid) {
    console.warn(`[MasterOrchestrator] Blueprint validation warning: ${validation.errors.join('; ')}`)
  }
  stageDurations['building_blueprint'] = Date.now() - tBlueStart

  // ==========================================
  // STAGE 2: PARALLEL FOUNDATION GENERATION
  // ==========================================
  const tFoundStart = Date.now()
  stateMachine.transitionTo('generating_foundations', 'Executing Stage 2 parallel foundation agents')
  notify('color_generation', 55, 'Executing parallel foundation agents (Colors, Type, Layout, Motion)...')

  const contextManager = new ScopedContextManager(manifest.requestId, blueprint.id)
  contextManager.setIntent(intent)
  contextManager.setStrategy(strategy, blueprint)

  const taskScheduler = new TaskScheduler(blueprint.dependencies, contextManager, {
    maxConcurrency: 5,
    onTaskProgress: (taskId, status, msg) => {
      if (taskId === 'task-color') notify('color_generation', 60, msg)
      if (taskId === 'task-typography') notify('typography_generation', 68, msg)
      if (taskId === 'task-layout') notify('deterministic_scales', 75, msg)
    },
  })

  // Execute Stage 2 tasks in parallel
  const foundationTaskIds = ['task-color', 'task-typography', 'task-layout', 'task-motion', 'task-comp-plan']
  const stage2Results = await taskScheduler.executeTaskGroup(foundationTaskIds)

  // Populate context manager with generated foundations
  const colorOutput = stage2Results.get('task-color')?.output
  const typoOutput = stage2Results.get('task-typography')?.output
  const layoutOutput = stage2Results.get('task-layout')?.output
  const motionOutput = stage2Results.get('task-motion')?.output
  const compPlanOutput = stage2Results.get('task-comp-plan')?.output

  if (colorOutput) contextManager.updateFoundation('colors', colorOutput)
  if (typoOutput) contextManager.updateFoundation('typography', typoOutput)
  if (layoutOutput) {
    contextManager.updateFoundation('spacing', layoutOutput.spacing)
    contextManager.updateFoundation('radius', layoutOutput.radius)
    contextManager.updateFoundation('grids', layoutOutput.grids)
  }
  if (motionOutput) contextManager.updateFoundation('motion', motionOutput)
  if (compPlanOutput && Array.isArray(compPlanOutput)) contextManager.setComponentPlan(compPlanOutput)

  stageDurations['generating_foundations'] = Date.now() - tFoundStart

  // ==========================================
  // STAGE 3: DEPENDENT SYNTHESIS
  // ==========================================
  const tCompStart = Date.now()
  stateMachine.transitionTo('generating_components', 'Inverting themes and synthesizing components')
  notify('theme_mapping', 82, 'Inverting semantic tokens for Light/Dark themes with WCAG AA enforcement...')

  // 3.1 Theme Inversion (ThemeArchitect)
  const themeAgent = globalAgentRegistry.get('ThemeArchitect')
  let themesOutput = { light: {} as any, dark: {} as any }
  if (themeAgent) {
    const themeRes = await themeAgent.execute({
      executionId: `exec_themes_${Date.now()}`,
      requestId: manifest.requestId,
      designSystemId: blueprint.id,
      agentId: 'ThemeArchitect',
      input: contextManager.getScopedContextForAgent('ThemeArchitect'),
      contextReferences: [],
      schemaVersion: '1.0.0',
      deadline: new Date(Date.now() + 15000).toISOString(),
      constraints: [],
    })
    if (themeRes.output) {
      themesOutput = themeRes.output
      contextManager.updateThemes(themesOutput)
    }
  }

  // 3.2 Component Specifications (ComponentArchitect)
  notify('canonical_assembly', 89, 'Synthesizing tailored component specifications & variant sets...')
  const compAgent = globalAgentRegistry.get('ComponentArchitect')
  let componentsOutput: ComponentSpecification[] = []
  if (compAgent) {
    const compRes = await compAgent.execute({
      executionId: `exec_comp_${Date.now()}`,
      requestId: manifest.requestId,
      designSystemId: blueprint.id,
      agentId: 'ComponentArchitect',
      input: {
        foundations: contextManager.getRawContext().foundations,
        plannedComponents: contextManager.getRawContext().components.plan,
      },
      contextReferences: [],
      schemaVersion: '1.0.0',
      deadline: new Date(Date.now() + 25000).toISOString(),
      constraints: [],
    })
    if (compRes.output && Array.isArray(compRes.output)) {
      componentsOutput = compRes.output
    }
  }
  if (componentsOutput.length === 0) {
    componentsOutput = JSON.parse(JSON.stringify(CANONICAL_COMPONENTS))
  }

  stageDurations['generating_components'] = Date.now() - tCompStart

  // Assemble Draft Specification
  let canonicalSpec: DesignSystemSpecification = {
    version: '1.0.0',
    name: input.projectName,
    description: input.description,
    framework: input.framework || 'react',
    platform: (input.platform as any) || 'web',
    mode: ['light', 'dark'],
    foundations: {
      colors: colorOutput || {
        brand: { primary: {}, secondary: {} },
        neutral: {},
        status: {},
      },
      typography: typoOutput || {
        fontFamilies: { primary: 'Inter', mono: 'monospace' },
        scale: {},
      },
      spacing: layoutOutput?.spacing || {},
      radius: layoutOutput?.radius || {},
      grids: layoutOutput?.grids || {},
      motion: motionOutput || { duration: {}, easing: {}, specifications: [] },
    } as any,
    themes: themesOutput,
    components: componentsOutput,
  }

  // ==========================================
  // STAGE 4: QUALITY GATES & TARGETED REFINEMENT
  // ==========================================
  const tValStart = Date.now()
  stateMachine.transitionTo('validating', 'Auditing WCAG contrast, token integrity, and brief compliance')
  notify('contrast_verification', 93, 'Auditing WCAG 2.1 AA/AAA contrast ratios & token bindings...')

  let qualityReport = qualityGateEngine.auditDesignSystem(canonicalSpec, intent, blueprint)
  let refinementResult: RefinementResult | undefined

  // If hard gate failed, perform bounded targeted refinement
  if (!qualityReport.passed) {
    stateMachine.transitionTo('refining', 'Applying targeted repair for quality gate violations')
    notify('contrast_verification', 96, 'Executing targeted repairs on flagged violations...')

    refinementResult = await refinementController.executeTargetedRefinement(
      canonicalSpec,
      qualityReport,
      intent,
      blueprint,
      3
    )

    if (refinementResult.success) {
      canonicalSpec = refinementResult.repairedSpecification
      qualityReport = refinementResult.finalReport
    }
    stateMachine.transitionTo('validating', 'Re-evaluating repaired specification')
  }

  stageDurations['validating'] = Date.now() - tValStart

  // ==========================================
  // STAGE 5: PUBLISHING & SYNCHRONIZATION
  // ==========================================
  const tPubStart = Date.now()
  stateMachine.transitionTo('publishing', 'Publishing synchronized Code, Figma, MCP, and Web Preview outputs')
  notify('publishing', 97, 'Synchronizing canonical spec to Code, Figma, and MCP resources...')

  const publishResult = await unifiedPublisher.publishDesignSystem(canonicalSpec, {
    includeZipArchive: false, // fast execution during workflow
  })
  stageDurations['publishing'] = Date.now() - tPubStart

  // ==========================================
  // STAGE 6: RESILIENCE CHECKPOINT & COMPLETION
  // ==========================================
  const allTaskStates = taskScheduler.getAllTaskStates()
  const completedTaskIds = allTaskStates.filter((t) => t.status === 'completed').map((t) => t.taskId)

  // Save resilience checkpoint
  checkpointStore.saveCheckpoint(generationId, 'completed', completedTaskIds, {
    manifest,
    intent,
    strategy,
    blueprint,
    foundations: canonicalSpec.foundations,
    components: canonicalSpec.components,
    themes: canonicalSpec.themes,
  })

  stateMachine.transitionTo('completed', 'Design system generated, verified, synchronized, and checkpointed')
  notify('canonical_assembly', 100, 'Canonical design system generated, synchronized & persisted.')

  const completedCount = allTaskStates.filter((t) => t.status === 'completed').length
  const failedCount = allTaskStates.filter((t) => t.status === 'failed').length

  return {
    specification: canonicalSpec,
    manifest,
    intent,
    strategy,
    blueprint,
    qualityReport,
    refinementResult,
    publishResult,
    stateMachine,
    taskStates: allTaskStates,
    executionMetrics: {
      totalDurationMs: Date.now() - overallStart,
      stageDurationsMs: stageDurations,
      tasksCompleted: completedCount,
      tasksFailed: failedCount,
    },
  }
}
