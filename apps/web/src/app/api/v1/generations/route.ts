import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createWholeDesignSystem } from '@/lib/design-system-generator'
import { getAllProjectsFromDb } from '@/lib/project-store'
import { activeJobs } from '@/lib/job-store'

const GenerateRequestSchema = z.object({
  jobId: z.string().optional(),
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

    const { jobId: requestedJobId, projectName, description, framework, platform } = parsed.data
    const jobId = requestedJobId || `job_${Date.now()}`

    activeJobs.set(jobId, {
      id: jobId,
      projectId: '',
      status: 'RUNNING',
      progress: 10,
      stage: 'intent_analysis',
      message: 'Analyzing prompt and synthesizing full design system...',
      createdAt: new Date().toISOString(),
    })

    // Execute full end-to-end design system creation
    const result = await createWholeDesignSystem({
      jobId,
      name: projectName,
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

    // Update job with final project id and completion status
    const job = activeJobs.get(jobId)
    if (job) {
      job.projectId = result.project.id
      job.status = 'COMPLETED'
      job.progress = 100
      job.stage = 'completed'
      job.message = 'Design system created and persisted.'
    }

    return NextResponse.json({
      success: true,
      jobId,
      projectId: result.project.id,
      designSystem: result.designSystem,
      project: result.project,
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
  const projects = await getAllProjectsFromDb()
  return NextResponse.json({ jobs, projects })
}
