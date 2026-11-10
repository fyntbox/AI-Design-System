export type DecisionCategory =
  | 'color'
  | 'typography'
  | 'layout'
  | 'motion'
  | 'component'
  | 'accessibility'
  | 'theme'

export type DecisionSource =
  | 'user_explicit'
  | 'design_strategy'
  | 'deterministic_rule'
  | 'clarification_resolution'
  | 'user_override'

export interface DesignDecision {
  decisionId: string
  category: DecisionCategory
  decision: string
  source: DecisionSource
  basedOn: string[]
  confidence: number // 0.0 - 1.0
  status: 'approved' | 'overridden' | 'pending_review'
  reason: string
  overriddenBy?: {
    userId?: string
    timestamp: string
    newDecision: string
    reason: string
  }
}

export class DecisionRegistry {
  private decisions = new Map<string, DesignDecision>()

  public register(decision: Omit<DesignDecision, 'decisionId' | 'status'> & { decisionId?: string }): DesignDecision {
    const id = decision.decisionId || `dec_${decision.category}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`
    const record: DesignDecision = {
      ...decision,
      decisionId: id,
      status: 'approved',
    }
    this.decisions.set(id, record)
    return record
  }

  public get(id: string): DesignDecision | undefined {
    return this.decisions.get(id)
  }

  public getAll(): DesignDecision[] {
    return Array.from(this.decisions.values())
  }

  public getByCategory(category: DecisionCategory): DesignDecision[] {
    return this.getAll().filter((d) => d.category === category)
  }

  public overrideDecision(
    decisionId: string,
    newDecision: string,
    reason: string,
    userId?: string
  ): DesignDecision {
    const existing = this.decisions.get(decisionId)
    if (!existing) {
      throw new Error(`Decision ${decisionId} does not exist in registry`)
    }

    existing.status = 'overridden'
    existing.overriddenBy = {
      userId,
      timestamp: new Date().toISOString(),
      newDecision,
      reason,
    }

    // Register the override as an active approved decision
    const overrideRecord: DesignDecision = {
      decisionId: `${decisionId}_override_${Date.now()}`,
      category: existing.category,
      decision: newDecision,
      source: 'user_override',
      basedOn: [...existing.basedOn, `Manual override of ${decisionId}`],
      confidence: 1.0,
      status: 'approved',
      reason,
    }
    this.decisions.set(overrideRecord.decisionId, overrideRecord)

    return overrideRecord
  }

  public clear(): void {
    this.decisions.clear()
  }
}

export const globalDecisionRegistry = new DecisionRegistry()

