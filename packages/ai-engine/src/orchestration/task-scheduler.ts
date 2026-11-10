import type { BlueprintTaskDependency } from '../strategy/blueprint-builder'
import type { AgentDefinition, AgentExecutionResult } from './agent-contracts'
import { globalAgentRegistry } from './agent-registry'
import { ScopedContextManager } from './context-manager'

export type TaskStatus =
  | 'pending'
  | 'ready'
  | 'running'
  | 'completed'
  | 'failed'
  | 'skipped'

export interface ScheduledTaskState {
  taskId: string
  taskName: string
  agentName: string
  dependsOn: string[]
  status: TaskStatus
  attempt: number
  startedAt?: string
  completedAt?: string
  result?: AgentExecutionResult
  error?: string
}

export interface TaskSchedulerOptions {
  maxConcurrency?: number
  defaultTimeoutMs?: number
  onTaskProgress?: (taskId: string, status: TaskStatus, message: string) => void
}

export class TaskScheduler {
  private tasks = new Map<string, ScheduledTaskState>()
  private contextManager: ScopedContextManager
  private maxConcurrency: number
  private defaultTimeoutMs: number
  private onTaskProgress?: (taskId: string, status: TaskStatus, message: string) => void

  constructor(
    dependencies: BlueprintTaskDependency[],
    contextManager: ScopedContextManager,
    options: TaskSchedulerOptions = {}
  ) {
    this.contextManager = contextManager
    this.maxConcurrency = options.maxConcurrency || 5
    this.defaultTimeoutMs = options.defaultTimeoutMs || 30000
    this.onTaskProgress = options.onTaskProgress

    for (const dep of dependencies) {
      this.tasks.set(dep.taskId, {
        taskId: dep.taskId,
        taskName: dep.taskName,
        agentName: dep.agentName,
        dependsOn: dep.dependsOn,
        status: dep.dependsOn.length === 0 ? 'ready' : 'pending',
        attempt: 0,
      })
    }
  }

  public getTaskState(taskId: string): ScheduledTaskState | undefined {
    return this.tasks.get(taskId)
  }

  public getAllTaskStates(): ScheduledTaskState[] {
    return Array.from(this.tasks.values())
  }

  /**
   * Resolves the next batch of ready tasks whose dependencies have all completed
   */
  public getReadyTasks(): ScheduledTaskState[] {
    const ready: ScheduledTaskState[] = []

    for (const task of this.tasks.values()) {
      if (task.status === 'pending') {
        const allDepsCompleted = task.dependsOn.every((depId) => {
          const depTask = this.tasks.get(depId)
          return depTask && depTask.status === 'completed'
        })

        if (allDepsCompleted) {
          task.status = 'ready'
          ready.push(task)
        }
      } else if (task.status === 'ready') {
        ready.push(task)
      }
    }

    return ready
  }

  /**
   * Executes a group of tasks concurrently up to configured maxConcurrency limit
   */
  public async executeTaskGroup(
    taskIds: string[],
    agentExecutorOverride?: (agentName: string, scopedContext: any) => Promise<any>
  ): Promise<Map<string, AgentExecutionResult>> {
    const results = new Map<string, AgentExecutionResult>()
    const queue = [...taskIds]
    const executing: Promise<void>[] = []

    const executeOne = async (taskId: string) => {
      const task = this.tasks.get(taskId)
      if (!task) return

      task.status = 'running'
      task.startedAt = new Date().toISOString()
      task.attempt++
      this.onTaskProgress?.(taskId, 'running', `Executing ${task.taskName}...`)

      const scopedContext = this.contextManager.getScopedContextForAgent(task.agentName)

      try {
        let output: any
        const agent = globalAgentRegistry.get(task.agentName)

        if (agentExecutorOverride) {
          output = await agentExecutorOverride(task.agentName, scopedContext)
        } else if (agent) {
          const res = await agent.execute({
            executionId: `exec_${taskId}_${Date.now()}`,
            requestId: this.contextManager.getRawContext().requestId,
            designSystemId: this.contextManager.getRawContext().designSystemId,
            agentId: task.agentName,
            input: scopedContext,
            contextReferences: [],
            schemaVersion: '1.0.0',
            deadline: new Date(Date.now() + this.defaultTimeoutMs).toISOString(),
            constraints: [],
          })
          if (res.status === 'failed') {
            throw new Error(res.errors?.[0]?.message || `${task.agentName} execution failed`)
          }
          output = res.output
        } else {
          // Fallback simulation if agent not registered
          output = { executed: true, agentName: task.agentName }
        }

        task.status = 'completed'
        task.completedAt = new Date().toISOString()
        const execResult: AgentExecutionResult = {
          executionId: `res_${taskId}`,
          agentId: task.agentName,
          status: 'completed',
          output,
        }
        task.result = execResult
        results.set(taskId, execResult)
        this.onTaskProgress?.(taskId, 'completed', `${task.taskName} completed.`)
      } catch (err: any) {
        task.status = 'failed'
        task.error = err.message || 'Execution error'
        const failedResult: AgentExecutionResult = {
          executionId: `res_${taskId}`,
          agentId: task.agentName,
          status: 'failed',
          errors: [{ code: 'TASK_EXECUTION_ERROR', message: task.error || 'Failed', recoverable: true }],
        }
        task.result = failedResult
        results.set(taskId, failedResult)
        this.onTaskProgress?.(taskId, 'failed', `${task.taskName} failed: ${task.error}`)
      }
    }

    // Process queue with sliding window concurrency
    while (queue.length > 0 || executing.length > 0) {
      while (queue.length > 0 && executing.length < this.maxConcurrency) {
        const nextId = queue.shift()!
        const promise = executeOne(nextId).then(() => {
          executing.splice(executing.indexOf(promise), 1)
        })
        executing.push(promise)
      }

      if (executing.length > 0) {
        await Promise.race(executing)
      }
    }

    return results
  }
}

