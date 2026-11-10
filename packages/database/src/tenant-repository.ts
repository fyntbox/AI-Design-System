import { prisma } from './index'

export class TenantAccessViolationError extends Error {
  public readonly statusCode = 403
  constructor(message: string = 'Cross-tenant resource access blocked') {
    super(message)
    this.name = 'TenantAccessViolationError'
  }
}

/**
 * Repository layer enforcing tenant boundaries on every query.
 * Per PRD §9.2 & Phase 9 Security Hardening.
 */
export class TenantScopedRepository {
  private workspaceId: string

  constructor(workspaceId: string) {
    if (!workspaceId) {
      throw new Error('TenantScopedRepository requires valid workspaceId')
    }
    this.workspaceId = workspaceId
  }

  /**
   * Retrieves project only if it belongs to this workspace
   */
  async getProject(projectId: string) {
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        workspaceId: this.workspaceId,
      },
    })

    if (!project) {
      return null
    }
    return project
  }

  /**
   * Asserts project belongs to this workspace or throws 403 error
   */
  async assertProjectAccess(projectId: string) {
    const project = await this.getProject(projectId)
    if (!project) {
      throw new TenantAccessViolationError(
        `Workspace '${this.workspaceId}' does not have access to project '${projectId}'`
      )
    }
    return project
  }

  /**
   * Finds all projects within this workspace boundary
   */
  async listProjects() {
    return prisma.project.findMany({
      where: {
        workspaceId: this.workspaceId,
      },
      orderBy: { updatedAt: 'desc' },
    })
  }

  /**
   * Finds design system bound to project inside this workspace
   */
  async getDesignSystem(projectId: string) {
    await this.assertProjectAccess(projectId)
    return prisma.designSystem.findUnique({
      where: { projectId },
      include: {
        tokens: true,
        components: true,
      },
    })
  }

  /**
   * Lists generation jobs scoped strictly to projects within this workspace
   */
  async listGenerationJobs(projectId: string) {
    await this.assertProjectAccess(projectId)
    return prisma.generationJob.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    })
  }
}
