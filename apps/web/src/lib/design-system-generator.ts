import {
  type DesignSystemSpecification,
  CANONICAL_COMPONENTS,
} from '@ds-os/design-core'
import { generateFoundationSystem } from '@ds-os/ai-engine'
import { generateMotionFoundations } from '@ds-os/design-tokens'
import { prisma } from '@ds-os/database'
import {
  activeJobs,
  projectComponentsStore,
  projectMotionStore,
  saveProjectDesignSystemSpec,
} from './job-store'
import { getProjectVersions } from './version-store'
import {
  type ProjectRecord,
  projectsListStore,
  calculateTokenCount,
  saveProject,
} from './project-store'
import {
  saveComponentsToDisk,
  saveMotionToDisk,
  slugifyProjectName,
} from './storage-file'

// Cache remote database availability to avoid repetitive stderr connection error logs when offline
let isRemoteDbAvailable: boolean | null = null

/**
 * Core Creation Engine: Connects ALL functions to create the entire design system:
 * 1. AI Orchestrator / Foundation Generator (Colors, Typography, Spacing, Grids)
 * 2. Dual Themes (Light and Dark mode mapping with WCAG validation)
 * 3. Canonical Components (20+ components with production React code & TS interfaces)
 * 4. Motion Foundations & Micro-Interactions (Spring physics & reduced-motion)
 * 5. Immutable baseline versioning (v1.0.0 release snapshot & sync log)
 * 6. Code generation & export files
 * 7. In-memory & DB persistence
 */
export async function createWholeDesignSystem(input: {
  name: string
  description: string
  framework?: string
  platform?: string
  jobId?: string
  onProgress?: (stage: string, progress: number, message: string) => void
}): Promise<{
  project: ProjectRecord
  designSystem: DesignSystemSpecification
  jobId: string
}> {
  const timestamp = Date.now()
  const baseSlug = slugifyProjectName(input.name)
  let projectId = baseSlug
  if (projectsListStore.has(projectId)) {
    projectId = `${baseSlug}-${timestamp.toString().slice(-4)}`
  }
  const jobId = input.jobId || `job-${timestamp}`

  // 1. Run multi-stage AI foundation & component synthesis
  const generationResult = await generateFoundationSystem({
    projectName: input.name,
    description: input.description,
    framework: input.framework || 'react',
    platform: input.platform || 'web',
    onProgress: input.onProgress,
  })

  const spec = generationResult.data

  // 2. Persist full specification into design stores
  saveProjectDesignSystemSpec(projectId, spec)

  // 3. Ensure components store has complete specification
  const compList = spec.components && spec.components.length > 0 ? spec.components : JSON.parse(JSON.stringify(CANONICAL_COMPONENTS))
  projectComponentsStore.set(projectId, compList)
  saveComponentsToDisk(projectId, compList)

  // 4. Ensure motion foundations are stored with complete specifications
  const defaultMotion = generateMotionFoundations()
  const completeMotion = {
    ...defaultMotion,
    ...spec.motion,
    specifications: spec.motion?.specifications?.length
      ? spec.motion.specifications
      : defaultMotion.specifications,
  }
  spec.motion = completeMotion
  projectMotionStore.set(projectId, completeMotion)
  saveMotionToDisk(projectId, completeMotion)

  // 5. Initialize release v1.0.0 in Version Store
  getProjectVersions(projectId)

  // 6. Calculate token and component metrics
  const tokensCount = calculateTokenCount(spec)
  const componentsCount = compList.length

  const projectRecord: ProjectRecord = {
    id: projectId,
    name: input.name,
    description: input.description,
    framework: input.framework || 'react',
    platform: input.platform || 'web',
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tokensCount,
    componentsCount,
    models: generationResult.model || 'OpenRouter AI',
  }

  // 7. Store project in projects registry and persist to disk
  saveProject(projectRecord)

  // 8. Record job completion in activeJobs
  activeJobs.set(jobId, {
    id: jobId,
    projectId,
    status: 'COMPLETED',
    progress: 100,
    stage: 'completed',
    message: 'Design system generation completed successfully.',
    output: spec,
    model: generationResult.model,
    usage: generationResult.usage,
    latencyMs: generationResult.latencyMs,
    createdAt: new Date(timestamp).toISOString(),
    completedAt: new Date().toISOString(),
  })

  // 9. Asynchronously persist design system spec to Prisma DB in background
  ;(async () => {
    try {
      const syncTimeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database connection timeout')), 8000)
      )

      await Promise.race([
        (async () => {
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

          await prisma.project.upsert({
            where: { id: projectId },
            create: {
              id: projectId,
              workspaceId: workspace.id,
              name: input.name,
              description: input.description,
              framework: input.framework || 'react',
              platform: input.platform || 'web',
              status: 'ACTIVE',
            },
            update: {
              name: input.name,
              description: input.description,
              framework: input.framework || 'react',
              platform: input.platform || 'web',
              status: 'ACTIVE',
            },
          })

          await prisma.designSystem.upsert({
            where: { projectId },
            create: {
              projectId,
              name: spec.name,
              schemaVersion: spec.version || '1.0.0',
            },
            update: {
              name: spec.name,
              schemaVersion: spec.version || '1.0.0',
            },
          })

          isRemoteDbAvailable = true
          console.log(`[ProjectStore] Synchronized project ${projectId} to PostgreSQL database.`)
        })(),
        syncTimeout,
      ])
    } catch (dbErr: any) {
      const reason = dbErr?.message?.includes("Can't reach database server")
        ? 'database pooler unreachable'
        : (dbErr?.message?.split('\n')[0] || 'offline')
      console.log(`[ProjectStore] Remote DB sync skipped (${reason}); saved locally to .data/ and memory.`)
    }
  })()

  return {
    project: projectRecord,
    designSystem: spec,
    jobId,
  }
}

