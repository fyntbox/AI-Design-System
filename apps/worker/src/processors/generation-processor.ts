import { generateDesignSystem, generateComponentSpecification, generateMotionSpecification } from '@ds-os/ai-engine'
import { validateDesignSystem } from '@ds-os/design-validators'
import { prisma, JobStatus, TokenCategory } from '@ds-os/database'

export interface GenerationJobPayload {
  jobId: string
  projectId: string
  jobType: 'full_system' | 'components' | 'motion'
  input: {
    projectName: string
    description: string
    framework?: string
    platform?: string
    componentName?: string
    category?: string
  }
}

/**
 * Processor for background generation jobs.
 * Runs asynchronously via BullMQ worker.
 */
export async function processGenerationJob(payload: GenerationJobPayload): Promise<void> {
  const { jobId, projectId, jobType, input } = payload

  // Mark job as RUNNING
  await prisma.generationJob.update({
    where: { id: jobId },
    data: {
      status: JobStatus.RUNNING,
      startedAt: new Date(),
    },
  })

  try {
    if (jobType === 'full_system') {
      const response = await generateDesignSystem({
        projectName: input.projectName,
        description: input.description,
        framework: input.framework,
        platform: input.platform,
      })

      // Deterministic validation
      const validation = validateDesignSystem(response.data)
      if (!validation.valid) {
        throw new Error(
          `Design system failed validation:\n${[
            ...validation.schemaErrors,
            ...validation.namingErrors,
            ...validation.referenceErrors,
          ].join('\n')}`
        )
      }

      const spec = response.data

      // Upsert DesignSystem in DB
      const designSystem = await prisma.designSystem.upsert({
        where: { projectId },
        create: {
          projectId,
          name: spec.name,
          schemaVersion: spec.version,
        },
        update: {
          name: spec.name,
          schemaVersion: spec.version,
        },
      })

      // Store Tokens
      if (spec.foundations.colors?.neutral) {
        for (const [step, val] of Object.entries(spec.foundations.colors.neutral)) {
          await prisma.designToken.upsert({
            where: {
              designSystemId_path_theme: {
                designSystemId: designSystem.id,
                path: `color/neutral/${step}`,
                theme: '',
              },
            },
            create: {
              designSystemId: designSystem.id,
              path: `color/neutral/${step}`,
              category: TokenCategory.PRIMITIVE,
              type: 'color',
              value: val,
              resolvedValue: String(val),
              description: `Neutral shade ${step}`,
            },
            update: {
              value: val,
              resolvedValue: String(val),
            },
          })
        }
      }

      // Store Components
      if (spec.components) {
        for (const comp of spec.components) {
          await prisma.componentDefinition.upsert({
            where: {
              designSystemId_name: {
                designSystemId: designSystem.id,
                name: comp.name,
              },
            },
            create: {
              designSystemId: designSystem.id,
              name: comp.name,
              category: comp.category,
              specification: comp as unknown as Record<string, unknown>,
            },
            update: {
              specification: comp as unknown as Record<string, unknown>,
            },
          })
        }
      }

      // Mark job as COMPLETED
      await prisma.generationJob.update({
        where: { id: jobId },
        data: {
          status: JobStatus.COMPLETED,
          output: spec as unknown as Record<string, unknown>,
          model: response.model,
          usage: response.usage as unknown as Record<string, unknown>,
          completedAt: new Date(),
        },
      })
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    await prisma.generationJob.update({
      where: { id: jobId },
      data: {
        status: JobStatus.FAILED,
        error: message,
        completedAt: new Date(),
      },
    })
    throw err
  }
}

