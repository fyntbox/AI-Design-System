export interface WorkflowCheckpoint {
  generationId: string
  stage: string
  timestamp: string
  completedTasks: string[]
  contextData: {
    manifest?: any
    intent?: any
    strategy?: any
    blueprint?: any
    foundations?: any
    components?: any[]
    themes?: any
  }
}

export class CheckpointStore {
  private checkpoints = new Map<string, WorkflowCheckpoint[]>()

  public saveCheckpoint(
    generationId: string,
    stage: string,
    completedTasks: string[],
    contextData: WorkflowCheckpoint['contextData']
  ): WorkflowCheckpoint {
    const checkpoint: WorkflowCheckpoint = {
      generationId,
      stage,
      timestamp: new Date().toISOString(),
      completedTasks: [...completedTasks],
      contextData: JSON.parse(JSON.stringify(contextData)),
    }

    if (!this.checkpoints.has(generationId)) {
      this.checkpoints.set(generationId, [])
    }
    this.checkpoints.get(generationId)!.push(checkpoint)

    return checkpoint
  }

  public getLatestCheckpoint(generationId: string): WorkflowCheckpoint | undefined {
    const list = this.checkpoints.get(generationId)
    if (!list || list.length === 0) return undefined
    return list[list.length - 1]
  }

  public getAllCheckpoints(generationId: string): WorkflowCheckpoint[] {
    return [...(this.checkpoints.get(generationId) || [])]
  }

  public canResume(generationId: string): boolean {
    const latest = this.getLatestCheckpoint(generationId)
    return Boolean(latest && latest.stage !== 'completed' && latest.stage !== 'failed')
  }

  public clear(generationId?: string): void {
    if (generationId) {
      this.checkpoints.delete(generationId)
    } else {
      this.checkpoints.clear()
    }
  }
}

export const checkpointStore = new CheckpointStore()

