import type { Metadata } from 'next'
import { GenerationMonitor } from '@/components/generation/generation-monitor'

export const metadata: Metadata = {
  title: 'Generating Design System',
}
export const dynamic = 'force-dynamic'

export default async function GenerationPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <div className="w-full py-8 px-4">
      <GenerationMonitor jobId={projectId} />
    </div>
  )
}

