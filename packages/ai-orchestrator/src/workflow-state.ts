export type GenerationStatus =
  | 'created'
  | 'normalizing'
  | 'analyzing_intent'
  | 'awaiting_clarification'
  | 'reviewing_intent'
  | 'creating_strategy'
  | 'building_blueprint'
  | 'generating_foundations'
  | 'generating_components'
  | 'validating'
  | 'refining'
  | 'publishing'
  | 'completed'
  | 'failed'
  | 'cancelled'

export interface WorkflowTransitionRecord {
  from: GenerationStatus
  to: GenerationStatus
  timestamp: string
  reason?: string
}

export const VALID_TRANSITIONS: Record<GenerationStatus, GenerationStatus[]> = {
  created: ['normalizing', 'cancelled', 'failed'],
  normalizing: ['analyzing_intent', 'failed', 'cancelled'],
  analyzing_intent: ['awaiting_clarification', 'reviewing_intent', 'creating_strategy', 'failed', 'cancelled'],
  awaiting_clarification: ['analyzing_intent', 'reviewing_intent', 'cancelled', 'failed'],
  reviewing_intent: ['creating_strategy', 'normalizing', 'cancelled', 'failed'],
  creating_strategy: ['building_blueprint', 'failed', 'cancelled'],
  building_blueprint: ['generating_foundations', 'creating_strategy', 'failed', 'cancelled'],
  generating_foundations: ['generating_components', 'refining', 'failed', 'cancelled'],
  generating_components: ['validating', 'refining', 'failed', 'cancelled'],
  validating: ['refining', 'publishing', 'completed', 'failed', 'cancelled'],
  refining: ['generating_foundations', 'generating_components', 'validating', 'failed', 'cancelled'],
  publishing: ['completed', 'failed', 'cancelled'],
  completed: [],
  failed: ['created', 'normalizing'], // Can restart
  cancelled: [],
}

export class WorkflowStateMachine {
  private current: GenerationStatus = 'created'
  private history: WorkflowTransitionRecord[] = []
  private generationId: string

  constructor(generationId: string, initialStatus: GenerationStatus = 'created') {
    this.generationId = generationId
    this.current = initialStatus
    this.history.push({
      from: 'created',
      to: initialStatus,
      timestamp: new Date().toISOString(),
      reason: 'Workflow initialized',
    })
  }

  public getState(): GenerationStatus {
    return this.current
  }

  public getGenerationId(): string {
    return this.generationId
  }

  public canTransitionTo(next: GenerationStatus): boolean {
    const allowed = VALID_TRANSITIONS[this.current] || []
    return allowed.includes(next)
  }

  public transitionTo(next: GenerationStatus, reason?: string): GenerationStatus {
    if (!this.canTransitionTo(next)) {
      throw new Error(
        `Invalid workflow transition for ${this.generationId}: cannot move from "${this.current}" to "${next}"`
      )
    }

    const record: WorkflowTransitionRecord = {
      from: this.current,
      to: next,
      timestamp: new Date().toISOString(),
      reason,
    }

    this.history.push(record)
    this.current = next
    return this.current
  }

  public isTerminal(): boolean {
    return this.current === 'completed' || this.current === 'failed' || this.current === 'cancelled'
  }

  public getHistory(): WorkflowTransitionRecord[] {
    return [...this.history]
  }
}

