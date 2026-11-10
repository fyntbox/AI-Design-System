/**
 * Structured Security Audit Logger
 * Records security-sensitive operations across organizations and agents.
 */

export type AuditAction =
  | 'AUTH_LOGIN'
  | 'AUTH_TOKEN_ROTATED'
  | 'AUTH_DENIED'
  | 'TENANT_ACCESS_DENIED'
  | 'SECRET_ENCRYPTED'
  | 'SECRET_DECRYPTED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'SPECIFICATION_PUBLISHED'
  | 'FIGMA_SYNC_EXECUTED'
  | 'TOKEN_UPDATE_PROPOSED'
  | 'COMPONENT_MODIFIED'

export interface SecurityAuditEvent {
  id: string
  action: AuditAction
  organizationId: string
  userId?: string
  resourceId?: string
  status: 'SUCCESS' | 'DENIED' | 'ERROR'
  ipAddress?: string
  userAgent?: string
  details?: Record<string, any>
  timestamp: string
}

export class AuditLogger {
  private events: SecurityAuditEvent[] = []
  private maxBufferSize: number

  constructor(maxBufferSize: number = 1000) {
    this.maxBufferSize = maxBufferSize
  }

  public log(event: Omit<SecurityAuditEvent, 'id' | 'timestamp'>): SecurityAuditEvent {
    const fullEvent: SecurityAuditEvent = {
      id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      ...event,
    }

    this.events.unshift(fullEvent)
    if (this.events.length > this.maxBufferSize) {
      this.events.pop()
    }

    return fullEvent
  }

  public getEvents(filter?: {
    organizationId?: string
    action?: AuditAction
    status?: 'SUCCESS' | 'DENIED' | 'ERROR'
    limit?: number
  }): SecurityAuditEvent[] {
    let result = [...this.events]

    if (filter?.organizationId) {
      result = result.filter((e) => e.organizationId === filter.organizationId)
    }

    if (filter?.action) {
      result = result.filter((e) => e.action === filter.action)
    }

    if (filter?.status) {
      result = result.filter((e) => e.status === filter.status)
    }

    if (filter?.limit) {
      result = result.slice(0, filter.limit)
    }

    return result
  }

  public clear(): void {
    this.events = []
  }
}

export const securityAuditLogger = new AuditLogger()

