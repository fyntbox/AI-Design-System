import { NextResponse } from 'next/server'
import { prisma } from '@ds-os/database'
import { activeJobs } from '@/lib/job-store'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  // 1. Check in-memory map first
  const memoryJob = activeJobs.get(id)
  if (memoryJob) {
    return NextResponse.json({ job: memoryJob })
  }

  // 2. Fall back to Prisma DB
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
    return NextResponse.json(
      { error: 'Database query failed', details: err.message },
      { status: 500 }
    )
  }
}
