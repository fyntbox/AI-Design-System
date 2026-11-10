import { NextResponse } from 'next/server'
import { prisma } from '@ds-os/database'
import { activeJobs } from '@/lib/job-store'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const { id } = await params

  // 1. Check in-memory map first
  const memoryJob = activeJobs.get(id)
  if (memoryJob) {
    return NextResponse.json({ job: memoryJob })
  }

  // 2. Return in-flight state if job was just initiated
  if (id.startsWith('job_') || id.startsWith('job-')) {
    return NextResponse.json({
      job: {
        id,
        status: 'RUNNING',
        progress: 10,
        stage: 'intent_analysis',
        message: 'Initializing generation orchestrator...',
      },
    })
  }

  // 3. Fall back to Prisma DB for historical jobs
  try {
    const dbJob = await prisma.generationJob.findUnique({
      where: { id },
      include: { project: true },
    })

    if (!dbJob) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    return NextResponse.json({ job: dbJob })
  } catch (err: any) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 })
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
  const { id } = await params

  const memoryJob = activeJobs.get(id)
  if (memoryJob) {
    memoryJob.status = 'CANCELLED'
    memoryJob.message = 'Generation cancelled by user'
    activeJobs.set(id, memoryJob)
    return NextResponse.json({ success: true, message: 'Generation cancelled' })
  }

  try {
    await prisma.generationJob.updateMany({
      where: { id },
      data: { status: 'CANCELLED' },
    })
  } catch {
    // Ignore db failure if not present
  }

  return NextResponse.json({ success: true, message: 'Generation cancelled' })
}
