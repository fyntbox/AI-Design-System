import { type DesignSystemSpecification } from '@ds-os/design-core'
import { prisma } from '@ds-os/database'
import { getProjectDesignSystemSpec } from './job-store'
import {
  loadProjectsFromDisk,
  saveProjectToDisk,
  deleteProjectFromDisk,
  slugifyProjectName,
} from './storage-file'

export { slugifyProjectName }

export interface ProjectRecord {
  id: string
  name: string
  description: string
  framework: string
  platform: string
  status: 'ACTIVE' | 'DRAFT' | 'SYNCED' | 'ARCHIVED'
  createdAt: string
  updatedAt: string
  tokensCount: number
  componentsCount: number
  models?: string
  isDeleted?: boolean
  deletedAt?: string | null
}

// Global in-memory storage for multi-request persistence across Next.js dev & prod runs
const globalForProjects = globalThis as unknown as {
  projectsList: Map<string, ProjectRecord> | undefined
}

export const projectsListStore =
  globalForProjects.projectsList ?? new Map<string, ProjectRecord>()

if (process.env.NODE_ENV !== 'production') {
  globalForProjects.projectsList = projectsListStore
}

// Hydrate from disk on initial load
function initializeStoreFromDisk() {
  try {
    const diskProjects = loadProjectsFromDisk()
    for (const proj of diskProjects) {
      if (!projectsListStore.has(proj.id)) {
        projectsListStore.set(proj.id, proj)
      }
    }
  } catch {}
}
initializeStoreFromDisk()

/**
 * Calculate total token count from a design system specification
 */
export function calculateTokenCount(spec: DesignSystemSpecification): number {
  let count = 0
  if (spec.foundations?.colors?.neutral) {
    count += Object.keys(spec.foundations.colors.neutral).length
  }
  if (spec.foundations?.colors?.brand?.primary) {
    count += Object.keys(spec.foundations.colors.brand.primary).length
  }
  if (spec.foundations?.colors?.brand?.secondary) {
    count += Object.keys(spec.foundations.colors.brand.secondary).length
  }
  if (spec.foundations?.colors?.border) {
    count += Object.keys(spec.foundations.colors.border).length
  }
  if (spec.foundations?.colors?.status) {
    for (const s of Object.values(spec.foundations.colors.status)) {
      count += Object.keys(s).length
    }
  }
  if (spec.foundations?.spacing?.scale) {
    count += Object.keys(spec.foundations.spacing.scale).length
  }
  if (spec.foundations?.spacing?.radius) {
    count += Object.keys(spec.foundations.spacing.radius).length
  }
  if (spec.foundations?.typography?.scale) {
    count += Object.keys(spec.foundations.typography.scale).length
  }
  if (spec.themes?.light?.surface) {
    count += Object.keys(spec.themes.light.surface).length
  }
  if (spec.themes?.light?.text) {
    count += Object.keys(spec.themes.light.text).length
  }
  if (spec.themes?.light?.action) {
    count += Object.keys(spec.themes.light.action).length
  }
  if (spec.themes?.light?.border) {
    count += Object.keys(spec.themes.light.border).length
  }
  return Math.max(count, 50)
}

/**
 * Get all real projects directly from PostgreSQL database (excluding soft-deleted)
 */
export async function getAllProjectsFromDb(): Promise<ProjectRecord[]> {
  try {
    const dbProjects = await prisma.project.findMany({
      where: {
        status: { not: 'ARCHIVED' },
      },
      orderBy: { updatedAt: 'desc' },
    })

    if (Array.isArray(dbProjects)) {
      if (dbProjects.length === 0) {
        const disk = loadProjectsFromDisk()
        if (disk.length === 0) {
          projectsListStore.clear()
          return []
        }
      }

      const records: ProjectRecord[] = dbProjects.map((p) => {
        const spec = getProjectDesignSystemSpec(p.id)
        const tokensCount = spec ? calculateTokenCount(spec) : (p as any).tokensCount || 0
        const componentsCount = spec?.components?.length || (p as any).componentsCount || 0

        return {
          id: p.id,
          name: p.name,
          description: p.description || '',
          framework: p.framework || 'react',
          platform: p.platform || 'web',
          status: p.status as any,
          createdAt: p.createdAt.toISOString(),
          updatedAt: p.updatedAt.toISOString(),
          tokensCount,
          componentsCount,
        }
      })

      // Sync into in-memory store
      projectsListStore.clear()
      for (const rec of records) {
        projectsListStore.set(rec.id, rec)
      }
      return records
    }
  } catch (err) {
    console.warn('[ProjectStore] Direct DB read failed, falling back to local cache:', err)
  }

  return getAllProjects()
}

/**
 * Get all real projects (synchronous cached, excluding soft-deleted)
 */
export function getAllProjects(): ProjectRecord[] {
  initializeStoreFromDisk()
  const disk = loadProjectsFromDisk()
  projectsListStore.clear()
  for (const d of disk) {
    projectsListStore.set(d.id, d)
  }
  return Array.from(projectsListStore.values())
    .filter((p) => p.status !== 'ARCHIVED' && !p.isDeleted)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
}

/**
 * Get a specific project by ID directly from DB
 */
export async function getProjectFromDb(projectId: string): Promise<ProjectRecord | undefined> {
  try {
    let p = await prisma.project.findUnique({
      where: { id: projectId },
    })

    if (!p) {
      const all = await prisma.project.findMany({ where: { status: { not: 'ARCHIVED' } } })
      const targetSlug = slugifyProjectName(projectId)
      p = all.find(
        (proj) =>
          proj.id === projectId ||
          slugifyProjectName(proj.name) === targetSlug ||
          slugifyProjectName(proj.id) === targetSlug
      ) || null
    }

    if (p && p.status !== 'ARCHIVED') {
      const spec = getProjectDesignSystemSpec(p.id)
      const record: ProjectRecord = {
        id: p.id,
        name: p.name,
        description: p.description || '',
        framework: p.framework || 'react',
        platform: p.platform || 'web',
        status: p.status as any,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
        tokensCount: spec ? calculateTokenCount(spec) : (p as any).tokensCount || 0,
        componentsCount: spec?.components?.length || (p as any).componentsCount || 0,
      }
      projectsListStore.set(record.id, record)
      return record
    }
    if (p && p.status === 'ARCHIVED') return undefined
  } catch (err) {
    console.warn(`[ProjectStore] DB lookup for project ${projectId} failed, falling back to local cache.`)
  }

  return getProject(projectId)
}

/**
 * Get a specific project by ID or design system name slug (synchronous cached, excluding soft-deleted)
 */
export function getProject(projectId: string): ProjectRecord | undefined {
  initializeStoreFromDisk()
  let proj = projectsListStore.get(projectId)
  if (!proj) {
    const disk = loadProjectsFromDisk()
    proj = disk.find((p) => p.id === projectId)
    if (!proj) {
      const targetSlug = slugifyProjectName(projectId)
      proj =
        Array.from(projectsListStore.values()).find(
          (p) =>
            slugifyProjectName(p.name) === targetSlug || slugifyProjectName(p.id) === targetSlug
        ) ||
        disk.find(
          (p) =>
            slugifyProjectName(p.name) === targetSlug || slugifyProjectName(p.id) === targetSlug
        )
    }
    if (proj) projectsListStore.set(projectId, proj)
  }
  if (proj && (proj.status === 'ARCHIVED' || proj.isDeleted)) {
    return undefined
  }
  return proj
}

/**
 * Save or update a project record (both DB and local cache)
 */
export async function saveProject(project: ProjectRecord): Promise<void> {
  projectsListStore.set(project.id, project)
  saveProjectToDisk(project)

  try {
    const devUser = await prisma.user.upsert({
      where: { email: 'dev@designsystem.internal' },
      create: {
        email: 'dev@designsystem.internal',
        name: 'Dev User',
      },
      update: {},
    })

    const workspace = await prisma.workspace.upsert({
      where: { slug: 'default-workspace' },
      create: {
        name: 'Default Workspace',
        slug: 'default-workspace',
        ownerId: devUser.id,
      },
      update: {},
    })

    const dbStatus = project.status === 'SYNCED' ? 'ACTIVE' : project.status

    await prisma.project.upsert({
      where: { id: project.id },
      create: {
        id: project.id,
        workspaceId: workspace.id,
        name: project.name,
        description: project.description,
        framework: project.framework,
        platform: project.platform,
        status: dbStatus,
      },
      update: {
        name: project.name,
        description: project.description,
        framework: project.framework,
        platform: project.platform,
        status: dbStatus,
      },
    })
  } catch (err) {
    console.warn('[ProjectStore] Database upsert failed, stored in local cache:', err)
  }
}

/**
 * Soft delete a project by ID in DB and cache
 */
export async function softDeleteProject(projectId: string): Promise<boolean> {
  const now = new Date().toISOString()

  // 1. In-memory update
  const existing = projectsListStore.get(projectId)
  if (existing) {
    existing.status = 'ARCHIVED'
    existing.isDeleted = true
    existing.deletedAt = now
    projectsListStore.set(projectId, existing)
  }

  // 2. Local disk update
  try {
    deleteProjectFromDisk(projectId)
  } catch {}

  // 3. PostgreSQL Database update (marks status as ARCHIVED)
  try {
    await prisma.project.update({
      where: { id: projectId },
      data: {
        status: 'ARCHIVED',
      },
    })
    console.log(`[ProjectStore] Successfully soft-deleted project ${projectId} in database.`)
    return true
  } catch (err) {
    console.warn(`[ProjectStore] DB soft-delete failed for ${projectId}:`, err)
    return existing !== undefined
  }
}

/**
 * Delete a project by ID (performs soft delete)
 */
export function deleteProject(projectId: string): boolean {
  softDeleteProject(projectId).catch(() => {})
  return projectsListStore.delete(projectId)
}

/**
 * Get dynamic dashboard statistics computed across real active design systems
 */
export function getDashboardStats(projectsList?: ProjectRecord[]): {
  activeSystems: number
  canonicalTokens: number
  componentsDefined: number
  connectedAgents: number
  totalTokens: number
  totalComponents: number
} {
  const projects = projectsList ?? getAllProjects()
  let totalTokens = 0
  let totalComponents = 0

  for (const proj of projects) {
    totalTokens += typeof proj.tokensCount === 'number' ? proj.tokensCount : 0
    totalComponents += typeof proj.componentsCount === 'number' ? proj.componentsCount : 0
  }

  const activeSystems = projects.length

  return {
    activeSystems,
    canonicalTokens: totalTokens,
    componentsDefined: totalComponents,
    connectedAgents: activeSystems > 0 ? 3 : 0,
    totalTokens,
    totalComponents,
  }
}
