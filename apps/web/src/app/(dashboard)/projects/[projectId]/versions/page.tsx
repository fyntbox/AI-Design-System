import type { Metadata } from 'next'
import { History, GitBranch, ArrowRight, Tag, Clock } from 'lucide-react'
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@ds-os/ui'

export const metadata: Metadata = { title: 'Version History' }

const MOCK_VERSIONS = [
  {
    version: 'v1.0.0',
    semver: 'MAJOR',
    summary: 'Initial canonical generation: 142 tokens, 24 components, dual light/dark themes.',
    author: 'AI Orchestrator (Kimi k2.6)',
    timestamp: 'Today at 2:30 PM',
    isCurrent: true,
  },
  {
    version: 'v0.9.0-rc',
    semver: 'PRE-RELEASE',
    summary: 'Foundation color science and 4px baseline spacing grid validation.',
    author: 'AI Orchestrator',
    timestamp: 'Yesterday at 4:15 PM',
    isCurrent: false,
  },
]

export default async function VersionsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <div className="mx-auto max-w-6xl pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--border-default)] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            <History size={14} />
            <span>Immutable Changelog</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Version History & Snapshots
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Every token modification and component generation creates an immutable snapshot.
          </p>
        </div>

        <Button variant="outline" size="md" className="gap-2 text-xs">
          <Tag size={14} />
          <span>Create Snapshot Tag</span>
        </Button>
      </div>

      <div className="space-y-4">
        {MOCK_VERSIONS.map((v) => (
          <Card key={v.version} className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-[var(--text-primary)]">
                    {v.version}
                  </span>
                  <Badge variant={v.isCurrent ? 'default' : 'secondary'} className="text-[10px]">
                    {v.isCurrent ? 'Active Production' : v.semver}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{v.summary}</p>
                <div className="flex items-center gap-3 text-[11px] text-[var(--text-tertiary)] pt-2">
                  <span>Author: {v.author}</span>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Clock size={11} />
                    <span>{v.timestamp}</span>
                  </div>
                </div>
              </div>

              {!v.isCurrent && (
                <Button variant="outline" size="sm" className="text-xs">
                  Restore
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
