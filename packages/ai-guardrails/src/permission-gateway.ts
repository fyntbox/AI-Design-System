/**
 * Permission Gateway & Agent Sandboxing Firewall
 * Strictly enforces Core Architectural Principle 4:
 * "AI agents must not directly access databases or unrestricted external integrations."
 */

export interface AgentPermissionContext {
  agentId: string
  allowedResources: ('tokens' | 'components' | 'themes' | 'motion' | 'manifest')[]
  allowNetwork: boolean
  allowDbDirect: false // Invariant: always false
  tenantId: string
}

export class SecurityViolationError extends Error {
  constructor(message: string, public readonly code: string = 'ERR_AGENT_SECURITY_VIOLATION') {
    super(`[PermissionGateway] ${message}`)
    this.name = 'SecurityViolationError'
  }
}

/**
 * Validates agent access before dispatching tasks.
 */
export function verifyAgentPermissions(
  agentId: string,
  targetResource: string,
  tenantId: string
): boolean {
  if (!tenantId) {
    throw new SecurityViolationError('Agent request rejected: Missing tenant isolation context.')
  }

  // Prevent direct DB access attempts
  if (targetResource.startsWith('database:') || targetResource.includes('prisma')) {
    throw new SecurityViolationError(
      `Agent "${agentId}" attempted illegal direct database access (${targetResource}).`
    )
  }

  // Prevent filesystem escape
  if (targetResource.includes('../') || targetResource.startsWith('/etc') || targetResource.startsWith('C:\\Windows')) {
    throw new SecurityViolationError(
      `Agent "${agentId}" attempted illegal filesystem path traversal (${targetResource}).`
    )
  }

  return true
}

