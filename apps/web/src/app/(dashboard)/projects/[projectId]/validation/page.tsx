import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { getProject } from '@/lib/project-store'
import { qualityGateEngine } from '@ds-os/ai-engine'
import { ValidationReportView } from './validation-report'

export const metadata: Metadata = {
  title: 'Validation & Quality Report',
}
export const dynamic = 'force-dynamic'

export default async function ValidationPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const project = getProject(projectId)
  const spec = getProjectDesignSystemSpec(projectId)

  if (!spec && !project) {
    notFound()
  }

  // Generate real-time 4-layer quality report
  const initialReport = qualityGateEngine.auditDesignSystem(spec)

  return (
    <div className="w-full pb-16 space-y-6">
      <ValidationReportView
        projectId={projectId}
        initialReport={initialReport}
        specName={project?.name || spec?.name}
      />
    </div>
  )
}
