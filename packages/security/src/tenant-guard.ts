/**
 * Multi-Tenant Authorization Guard & Access Control
 * Enforces tenant isolation boundaries across all services and endpoints.
 */

export type UserRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'VIEWER' | 'AGENT'

export interface TenantSecurityContext {
  organizationId: string
  userId: string
  role: UserRole
  accessibleProjectIds?: string[] // Optional project-level scoping
  isSuperAdmin?: boolean
}

export class TenantAccessDeniedError extends Error {
  public readonly statusCode = 403
  public readonly code = 'TENANT_ACCESS_DENIED'

  constructor(message: string = 'Access denied: Cross-tenant operation prohibited') {
    super(message)
    this.name = 'TenantAccessDeniedError'
  }
}

/**
 * Asserts that the provided security context has authority over the target organization.
 * Throws TenantAccessDeniedError (HTTP 403) on cross-tenant violation.
 */
export function verifyOrganizationAccess(
  context: TenantSecurityContext,
  targetOrganizationId: string
): void {
  if (context.isSuperAdmin) {
    return
  }

  if (!context.organizationId || context.organizationId !== targetOrganizationId) {
    throw new TenantAccessDeniedError(
      `Access denied: Context organization '${context.organizationId}' cannot access tenant '${targetOrganizationId}'`
    )
  }
}

/**
 * Validates tenant access and role permissions.
 * Returns boolean status instead of throwing.
 */
export function authorizeTenantRequest(
  context: TenantSecurityContext,
  targetOrganizationId: string,
  requiredRole?: UserRole
): boolean {
  if (context.isSuperAdmin) {
    return true
  }

  if (context.organizationId !== targetOrganizationId) {
    return false
  }

  if (requiredRole) {
    const roleRank: Record<UserRole, number> = {
      OWNER: 5,
      ADMIN: 4,
      MEMBER: 3,
      AGENT: 2,
      VIEWER: 1,
    }

    const currentRank = roleRank[context.role] || 0
    const neededRank = roleRank[requiredRole] || 0

    return currentRank >= neededRank
  }

  return true
}

/**
 * Verifies if user context is allowed to access specific project ID within tenant.
 */
export function verifyProjectAccess(
  context: TenantSecurityContext,
  targetProjectId: string
): void {
  if (context.isSuperAdmin) {
    return
  }

  if (context.accessibleProjectIds && !context.accessibleProjectIds.includes('*')) {
    if (!context.accessibleProjectIds.includes(targetProjectId)) {
      throw new TenantAccessDeniedError(
        `Access denied: User is not authorized to access project '${targetProjectId}'`
      )
    }
  }
}

