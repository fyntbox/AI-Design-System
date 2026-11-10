/**
 * Atomic Credit Accounting Engine (Phase 1)
 *
 * Implements strict two-phase atomic credit accounting:
 * 1. Reservation: Holds credits at job initiation (preventing over-drafting).
 * 2. Capture: Permanently commits held credits upon successful pipeline completion.
 * 3. Release: Refunds held credits upon unrecoverable job failure or cancellation.
 */

export interface CreditBalance {
  workspaceId: string
  totalCredits: number
  heldCredits: number
  availableCredits: number
}

export interface CreditReservation {
  reservationId: string
  workspaceId: string
  jobId: string
  amount: number
  status: 'HELD' | 'CAPTURED' | 'RELEASED'
  createdAt: string
  settledAt?: string
  reason?: string
}

export class InsufficientCreditsError extends Error {
  constructor(workspaceId: string, required: number, available: number) {
    super(
      `Insufficient credits for workspace "${workspaceId}". Required: ${required}, Available: ${available}`
    )
    this.name = 'InsufficientCreditsError'
  }
}

export class CreditReservationNotFoundError extends Error {
  constructor(jobOrReservationId: string) {
    super(`Credit reservation not found for identifier: "${jobOrReservationId}"`)
    this.name = 'CreditReservationNotFoundError'
  }
}

export class AtomicCreditAccountant {
  // In-memory ledger storing balances per workspace
  private balances = new Map<string, { total: number; held: number }>()
  // Active and historical reservations indexed by jobId and reservationId
  private reservations = new Map<string, CreditReservation>()
  private jobToReservationMap = new Map<string, string>()

  constructor(initialBalances?: Record<string, number>) {
    if (initialBalances) {
      for (const [wsId, total] of Object.entries(initialBalances)) {
        this.balances.set(wsId, { total, held: 0 })
      }
    }
  }

  /**
   * Initializes or credits a workspace account.
   */
  public setBalance(workspaceId: string, totalCredits: number): CreditBalance {
    const existing = this.balances.get(workspaceId) || { total: 0, held: 0 }
    existing.total = Math.max(0, totalCredits)
    this.balances.set(workspaceId, existing)
    return this.getBalance(workspaceId)
  }

  /**
   * Retrieves live balance for a workspace.
   */
  public getBalance(workspaceId: string): CreditBalance {
    const rec = this.balances.get(workspaceId) || { total: 0, held: 0 }
    return {
      workspaceId,
      totalCredits: rec.total,
      heldCredits: rec.held,
      availableCredits: Math.max(0, rec.total - rec.held),
    }
  }

  /**
   * Atomically reserves credits for an incoming pipeline job.
   * Throws InsufficientCreditsError if available credits < amount.
   */
  public reserveCredits(
    workspaceId: string,
    jobId: string,
    amount: number,
    reason = 'AI Design System Generation'
  ): CreditReservation {
    if (amount <= 0) {
      throw new Error(`Credit reservation amount must be positive. Received: ${amount}`)
    }

    const rec = this.balances.get(workspaceId) || { total: 0, held: 0 }
    const available = rec.total - rec.held

    if (available < amount) {
      throw new InsufficientCreditsError(workspaceId, amount, available)
    }

    // Atomically increment held credits
    rec.held += amount
    this.balances.set(workspaceId, rec)

    const reservationId = `res_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    const reservation: CreditReservation = {
      reservationId,
      workspaceId,
      jobId,
      amount,
      status: 'HELD',
      createdAt: new Date().toISOString(),
      reason,
    }

    this.reservations.set(reservationId, reservation)
    this.jobToReservationMap.set(jobId, reservationId)

    return reservation
  }

  /**
   * Atomically captures held credits upon successful job completion.
   */
  public captureCredits(jobOrReservationId: string): CreditReservation {
    const resId = this.jobToReservationMap.get(jobOrReservationId) || jobOrReservationId
    const res = this.reservations.get(resId)

    if (!res) {
      throw new CreditReservationNotFoundError(jobOrReservationId)
    }

    if (res.status === 'CAPTURED') {
      return res // Idempotent capture
    }

    if (res.status === 'RELEASED') {
      throw new Error(
        `Cannot capture reservation "${resId}" because it has already been released/refunded.`
      )
    }

    const rec = this.balances.get(res.workspaceId)
    if (rec) {
      // Deduct from total and release hold
      rec.total = Math.max(0, rec.total - res.amount)
      rec.held = Math.max(0, rec.held - res.amount)
      this.balances.set(res.workspaceId, rec)
    }

    res.status = 'CAPTURED'
    res.settledAt = new Date().toISOString()
    this.reservations.set(resId, res)

    return res
  }

  /**
   * Atomically releases held credits back to available balance upon job failure or cancellation.
   */
  public releaseCredits(jobOrReservationId: string, reason?: string): CreditReservation {
    const resId = this.jobToReservationMap.get(jobOrReservationId) || jobOrReservationId
    const res = this.reservations.get(resId)

    if (!res) {
      throw new CreditReservationNotFoundError(jobOrReservationId)
    }

    if (res.status === 'RELEASED') {
      return res // Idempotent release
    }

    if (res.status === 'CAPTURED') {
      throw new Error(
        `Cannot release reservation "${resId}" because it has already been captured.`
      )
    }

    const rec = this.balances.get(res.workspaceId)
    if (rec) {
      // Release the hold without touching total credits
      rec.held = Math.max(0, rec.held - res.amount)
      this.balances.set(res.workspaceId, rec)
    }

    res.status = 'RELEASED'
    res.settledAt = new Date().toISOString()
    if (reason) res.reason = `${res.reason || ''} [Refunded: ${reason}]`.trim()
    this.reservations.set(resId, res)

    return res
  }

  /**
   * Retrieves reservation details by job or reservation ID.
   */
  public getReservation(jobOrReservationId: string): CreditReservation | undefined {
    const resId = this.jobToReservationMap.get(jobOrReservationId) || jobOrReservationId
    return this.reservations.get(resId)
  }
}

// Global singleton instance
export const globalCreditAccountant = new AtomicCreditAccountant()

