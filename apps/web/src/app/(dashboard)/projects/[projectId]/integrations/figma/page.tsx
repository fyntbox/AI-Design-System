import type { Metadata } from 'next'
import { Figma, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react'
import {
  Button,
  Input,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '@ds-os/ui'

export const metadata: Metadata = { title: 'Figma Integration' }

export default async function FigmaIntegrationPage({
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
            <Figma size={14} />
            <span>Figma Synchronizer</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Native Figma Library Sync
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Push canonical design tokens as native Figma variables and generate editable component sets.
          </p>
        </div>

        <Badge variant="outline" className="text-xs self-start sm:self-auto">
          Companion Plugin Ready
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Connection Setup */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Figma Document Connection</CardTitle>
            <CardDescription className="text-xs">
              Link this design system directly to a target Figma file.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="figma-file">Figma File Key or URL</Label>
              <Input
                id="figma-file"
                placeholder="https://www.figma.com/design/:fileKey/..."
                defaultValue="https://www.figma.com/design/AbCdEfGhIjK/Apex-UI"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="token-collection">Target Variable Collection</Label>
              <Input
                id="token-collection"
                defaultValue="Design System OS Tokens"
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs text-[var(--text-tertiary)]">
                OAuth token active
              </span>
              <Button size="md" className="gap-2">
                <RefreshCw size={14} />
                <span>Sync to Figma</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Sync Summary */}
        <Card className="bg-[var(--surface-secondary)] border-[var(--border-default)]">
          <CardHeader>
            <CardTitle className="text-sm">Variable Collections Mapped</CardTitle>
            <CardDescription className="text-xs">
              Created natively in your Figma file:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-[var(--radius-md)] bg-[var(--surface-primary)] border border-[var(--border-default)]">
              <div>
                <p className="font-semibold text-[var(--text-primary)]">Primitives Collection</p>
                <p className="text-[11px] text-[var(--text-secondary)]">Raw color scales, space, radius</p>
              </div>
              <Badge variant="secondary" className="text-[10px]">64 Variables</Badge>
            </div>

            <div className="flex items-center justify-between p-3 rounded-[var(--radius-md)] bg-[var(--surface-primary)] border border-[var(--border-default)]">
              <div>
                <p className="font-semibold text-[var(--text-primary)]">Semantics (Light / Dark Modes)</p>
                <p className="text-[11px] text-[var(--text-secondary)]">Mode-switched semantic aliases</p>
              </div>
              <Badge variant="secondary" className="text-[10px]">48 Variables</Badge>
            </div>

            <div className="flex items-center justify-between p-3 rounded-[var(--radius-md)] bg-[var(--surface-primary)] border border-[var(--border-default)]">
              <div>
                <p className="font-semibold text-[var(--text-primary)]">Component Tokens</p>
                <p className="text-[11px] text-[var(--text-secondary)]">Button, input, card bindings</p>
              </div>
              <Badge variant="secondary" className="text-[10px]">30 Variables</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
