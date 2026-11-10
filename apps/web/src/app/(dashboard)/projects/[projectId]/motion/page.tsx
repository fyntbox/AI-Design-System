import type { Metadata } from 'next'
import { MotionStudio } from './motion-studio'
import { getProjectMotion } from '@/lib/job-store'

export const metadata: Metadata = {
  title: 'Motion Studio & Physics Playground',
}
export const dynamic = 'force-dynamic'

export default async function MotionPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const motion = getProjectMotion(projectId)

  return <MotionStudio projectId={projectId} initialMotion={motion} />
}
