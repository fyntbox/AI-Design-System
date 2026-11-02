import type { Metadata } from 'next'
import { Palette, ShieldCheck, Download } from 'lucide-react'
import { Button, Badge } from '@ds-os/ui'
import { TokenEditor } from './token-editor'
import { getProjectDesignSystemSpec } from '@/lib/job-store'

export const metadata: Metadata = { title: 'Foundations & Tokens' }

export default async function FoundationsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const spec = getProjectDesignSystemSpec(projectId)

  return (
    <div className="mx-auto max-w-6xl pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold  tracking-wider text-[var(--text-tertiary)]">
            <Palette size={14} />
            <span>Design Foundations</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Tokens & Foundations
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Canonical design tokens organized into primitive scales and semantic roles. Edit, lock, and regenerate individual groups.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button asChild variant="outline" size="md" className="gap-2 text-xs">
            <a href={`/api/v1/projects/${projectId}/tokens?format=css`} download="tokens.css">
              <Download size={14} />
              <span>Export CSS</span>
            </a>
          </Button>
        </div>
      </div>

      {/* Interactive Two-Panel Token Editor */}
      <TokenEditor projectId={projectId} initialSpec={spec} />
    </div>
  )
}
