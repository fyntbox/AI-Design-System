import { NextResponse } from 'next/server'
import { z } from 'zod'
import { generateFoundationSystem } from '@ds-os/ai-engine'
import { prisma, JobStatus, TokenCategory } from '@ds-os/database'
import { validateDesignSystem } from '@ds-os/design-validators'
import { activeJobs } from '@/lib/job-store'

const GenerateRequestSchema = z.object({
  projectName: z.string().min(1, 'Project name is required'),
  description: z.string().min(1, 'Description is required'),
  framework: z.string().default('react'),
  platform: z.string().default('web'),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = GenerateRequestSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request payload', details: parsed.error.format() },
        { status: 400 }
      )
    }

    const { projectName, description, framework, platform } = parsed.data
    const jobId = `job_${Date.now()}`
    const projectId = `proj_${Date.now()}`

    activeJobs.set(jobId, {
      id: jobId,
      projectId,
      status: 'RUNNING',
      progress: 10,
      stage: 'intent_analysis',
      message: 'Analyzing user prompt and intent...',
      createdAt: new Date().toISOString(),
    })

    // Run multi-stage foundation generation
    const response = await generateFoundationSystem({
      projectName,
      description,
      framework,
      platform,
      onProgress: (stage, progress, message) => {
        const job = activeJobs.get(jobId)
        if (job) {
          job.stage = stage
          job.progress = progress
          job.message = message
        }
      },
    })

    const spec = response.data

    // Deterministic validation
    const validation = validateDesignSystem(spec)
    if (!validation.valid) {
      console.warn('[Generations API] Validation warnings:', validation)
    }

    // Try persisting to Prisma DB if database is connected
    try {
      // 1. Ensure a default dev user & workspace exist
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

      // 2. Create Project
      const project = await prisma.project.create({
        data: {
          id: projectId,
          workspaceId: workspace.id,
          name: projectName,
          description,
          framework,
          platform,
          status: 'ACTIVE',
        },
      })

      // 3. Create DesignSystem
      const designSystem = await prisma.designSystem.create({
        data: {
          projectId: project.id,
          name: spec.name,
          schemaVersion: spec.version,
        },
      })

      // 4. Store Tokens
      const tokensToInsert: any[] = []

      // Neutral Primitives
      if (spec.foundations.colors?.neutral) {
        for (const [step, val] of Object.entries(spec.foundations.colors.neutral)) {
          tokensToInsert.push({
            designSystemId: designSystem.id,
            path: `color/neutral/${step}`,
            category: TokenCategory.PRIMITIVE,
            type: 'color',
            value: val,
            resolvedValue: String(val),
            description: `Neutral shade ${step}`,
          })
        }
      }

      // Primary Primitives
      if (spec.foundations.colors?.brand?.primary) {
        for (const [step, val] of Object.entries(spec.foundations.colors.brand.primary)) {
          tokensToInsert.push({
            designSystemId: designSystem.id,
            path: `color/primary/${step}`,
            category: TokenCategory.PRIMITIVE,
            type: 'color',
            value: val,
            resolvedValue: String(val),
            description: `Primary brand shade ${step}`,
          })
        }
      }

      // Spacing Scale
      if (spec.foundations.spacing?.scale) {
        for (const [step, val] of Object.entries(spec.foundations.spacing.scale)) {
          tokensToInsert.push({
            designSystemId: designSystem.id,
            path: `space/${step}`,
            category: TokenCategory.PRIMITIVE,
            type: 'dimension',
            value: val,
            resolvedValue: String(val),
            description: `Spacing step ${step}`,
          })
        }
      }

      for (const t of tokensToInsert) {
        await prisma.designToken.create({ data: t }).catch(() => {})
      }

      // 5. Create Components
      if (spec.components) {
        for (const comp of spec.components) {
          await prisma.componentDefinition.create({
            data: {
              designSystemId: designSystem.id,
              name: comp.name,
              category: comp.category,
              specification: comp as any,
            },
          }).catch(() => {})
        }
      }

      // 6. Record GenerationJob
      await prisma.generationJob.create({
        data: {
          id: jobId,
          projectId: project.id,
          jobType: 'foundations',
          status: JobStatus.COMPLETED,
          input: { projectName, description, framework, platform },
          output: spec as any,
          model: response.model,
          usage: response.usage as any,
          completedAt: new Date(),
        },
      }).catch(() => {})
    } catch (dbErr) {
      console.warn('[Generations API] Database persistence skipped or unavailable (offline mode):', dbErr)
    }

    // Update in-memory job status
    activeJobs.set(jobId, {
      id: jobId,
      projectId,
      status: 'COMPLETED',
      progress: 100,
      stage: 'completed',
      message: 'Design system generation completed successfully.',
      output: spec,
      model: response.model,
      usage: response.usage,
      latencyMs: response.latencyMs,
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    })

    return NextResponse.json({
      success: true,
      jobId,
      projectId,
      designSystem: spec,
      model: response.model,
      usage: response.usage,
      latencyMs: response.latencyMs,
    })
  } catch (err: any) {
    console.error('[Generations API] Error in generation handler:', err)
    return NextResponse.json(
      { error: err.message || 'Generation failed' },
      { status: 500 }
    )
  }
}

export async function GET() {
  const jobs = Array.from(activeJobs.values()).reverse()
  return NextResponse.json({ jobs })
}
