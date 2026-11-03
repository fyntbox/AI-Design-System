import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createWholeDesignSystem } from '@/lib/design-system-generator'
import { getAllProjects } from '@/lib/project-store'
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
    const tempJobId = `job_${Date.now()}`

    activeJobs.set(tempJobId, {
      id: tempJobId,
      projectId: '',
      status: 'RUNNING',
      progress: 10,
      stage: 'intent_analysis',
      message: 'Analyzing prompt and synthesizing full design system...',
      createdAt: new Date().toISOString(),
    })

    // Execute full end-to-end design system creation
    const result = await createWholeDesignSystem({
      name: projectName,
      description,
      framework,
      platform,
      onProgress: (stage, progress, message) => {
        const job = activeJobs.get(tempJobId)
        if (job) {
          job.stage = stage
          job.progress = progress
          job.message = message
        }
      },
    })

    // Update temp job with final project id
    const job = activeJobs.get(tempJobId)
    if (job) {
      job.projectId = result.project.id
      job.status = 'COMPLETED'
      job.progress = 100
      job.stage = 'completed'
      job.message = 'Design system created and persisted.'
    }

    return NextResponse.json({
      success: true,
      jobId: result.jobId,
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
  const projects = getAllProjects()
  return NextResponse.json({ jobs, projects })
}
