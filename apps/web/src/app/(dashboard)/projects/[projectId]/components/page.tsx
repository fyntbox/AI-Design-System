import type { Metadata } from 'next'
import { ComponentStudio } from './component-studio'
import { getProjectComponents } from '@/lib/job-store'

export const metadata: Metadata = {
  title: 'Component Studio & Playground',
}

export default async function ComponentsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const initialComponents = getProjectComponents(projectId)

  return <ComponentStudio projectId={projectId} initialComponents={initialComponents} />
}
