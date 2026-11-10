import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  globalAgentRegistry,
  WorkflowStateMachine,
  ScopedContextManager,
  TaskScheduler,
  executeDesignSystemWorkflow,
  STANDARD_BLUEPRINT_DEPENDENCIES,
} from '../../packages/ai-engine/src'

describe('Core Orchestrator & State Machine (Phase 3)', () => {
  it('registers all 8 specialized generation agents in globalAgentRegistry', () => {
    const agents = globalAgentRegistry.list()
    assert.ok(agents.length >= 8, `Expected at least 8 agents, found ${agents.length}`)

    const requiredIds = [
      'ColorArchitect',
      'TypographyArchitect',
      'LayoutArchitect',
      'MotionArchitect',
      'ComponentPlanner',
      'ThemeArchitect',
      'ComponentArchitect',
      'CodeGenerator',
    ]

    for (const id of requiredIds) {
      assert.ok(globalAgentRegistry.has(id), `Agent ${id} must be registered`)
      const def = globalAgentRegistry.get(id)!
      assert.strictEqual(def.agentId, id)
      assert.ok(def.timeoutMs > 0)
      assert.ok(typeof def.execute === 'function')
    }
  })

  it('enforces valid workflow state machine transitions and rejects illegal transitions', () => {
    const sm = new WorkflowStateMachine('gen-unit-test', 'created')
    assert.strictEqual(sm.getState(), 'created')

    // Valid transition
    sm.transitionTo('normalizing')
    assert.strictEqual(sm.getState(), 'normalizing')

    sm.transitionTo('analyzing_intent')
    assert.strictEqual(sm.getState(), 'analyzing_intent')

    sm.transitionTo('creating_strategy')
    assert.strictEqual(sm.getState(), 'creating_strategy')

    // Illegal transition: cannot jump directly from creating_strategy to completed
    assert.throws(
      () => sm.transitionTo('completed'),
      /Invalid workflow transition/
    )
  })

  it('scopes shared context across layers preventing cross-agent context leaks', () => {
    const cm = new ScopedContextManager('req-123', 'ds-456')

    cm.setIntent({
      product: { category: { value: 'Fintech' } },
      visualDirection: {
        primaryColor: { value: '#10B981' },
        density: { value: 'compact' },
        shapeLanguage: { value: 'sharp' },
      },
      technicalRequirements: { accessibility: { value: 'WCAG_AA' } },
    } as any)

    // Color Architect should only see color-related properties
    const colorContext = cm.getScopedContextForAgent('ColorArchitect')
    assert.strictEqual(colorContext.intent.primaryColor, '#10B981')
    assert.strictEqual(colorContext.intent.category, 'Fintech')
    assert.strictEqual(colorContext.implementation, undefined)

    // Layout Architect should only see density and shape
    const layoutContext = cm.getScopedContextForAgent('LayoutArchitect')
    assert.strictEqual(layoutContext.density, 'compact')
    assert.strictEqual(layoutContext.shapeLanguage, 'sharp')
  })

  it('resolves DAG task dependencies and executes parallel tasks', async () => {
    const cm = new ScopedContextManager('req-123', 'ds-456')
    const scheduler = new TaskScheduler(STANDARD_BLUEPRINT_DEPENDENCIES, cm, {
      maxConcurrency: 3,
    })

    const readyTasks = scheduler.getReadyTasks()
    assert.ok(readyTasks.some((t) => t.taskId === 'task-intent'), 'Root task must be ready')

    // Execute root task
    const results = await scheduler.executeTaskGroup(['task-intent'])
    assert.strictEqual(results.get('task-intent')?.status, 'completed')

    // After task-intent finishes, task-strategy becomes ready
    const nextBatch = scheduler.getReadyTasks()
    assert.ok(nextBatch.some((t) => t.taskId === 'task-strategy'), 'task-strategy should now be ready')
  })
})

describe('Specialized Generation Agents & End-to-End Execution (Phase 4)', () => {
  it('executes full master workflow from prompt to canonical specification', async () => {
    const progressLog: string[] = []

    const result = await executeDesignSystemWorkflow({
      projectName: 'Nova Design System',
      description: 'A modern B2B SaaS dashboard with Electric Indigo #635BFF as primary color and compact data tables.',
      density: 'compact',
      shapeLanguage: 'rounded',
      themePreference: 'both',
      onProgress: (stage, progress, msg) => {
        progressLog.push(`${stage}: ${progress}% - ${msg}`)
      },
    })

    // Assert overall execution success
    assert.ok(result.specification, 'Must produce a canonical specification')
    assert.strictEqual(result.specification.name, 'Nova Design System')
    assert.strictEqual(result.stateMachine.getState(), 'completed')

    // Assert Stage 2 Parallel Foundation outputs
    const foundations = result.specification.foundations
    assert.ok(foundations.colors?.brand?.primary, 'Must generate primary color scale')
    assert.strictEqual(foundations.colors.brand.primary['600']?.toLowerCase(), '#635bff')
    assert.ok(foundations.typography?.scale?.headingLg)
    assert.ok(foundations.spacing)
    assert.ok(foundations.motion)

    // Assert Stage 3 Dependent Outputs
    assert.ok(result.specification.themes?.light)
    assert.ok(result.specification.themes?.dark)
    assert.ok(result.specification.components.length >= 20, 'Must include at least 20 components')

    // Assert execution metrics
    assert.ok(result.executionMetrics.totalDurationMs > 0)
    assert.ok(result.executionMetrics.tasksCompleted >= 5)
    assert.strictEqual(result.executionMetrics.tasksFailed, 0)
    assert.ok(progressLog.length > 0, 'Progress callbacks must have fired')
  })
})

