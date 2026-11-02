import type { Metadata } from 'next'
import { Sliders, Save, Trash2, Cpu } from 'lucide-react'
import {
  Button,
  Input,
  Textarea,
  Label,
  Select,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@ds-os/ui'

export const metadata: Metadata = { title: 'Project Settings' }

export default async function ProjectSettingsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <div className="mx-auto max-w-4xl pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--border-default)] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            <Sliders size={14} />
            <span>Configuration</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Project Settings
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Manage system metadata, model assignments, and integrations.
          </p>
        </div>

        <Button size="md" className="gap-2 text-xs">
          <Save size={14} />
          <span>Save Changes</span>
        </Button>
      </div>

      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">General Information</CardTitle>
          <CardDescription className="text-xs">
            System identifiers used in token namespaces and MCP resources.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="proj-name">System Name</Label>
            <Input id="proj-name" defaultValue="Apex Design System" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="proj-slug">Namespace Slug</Label>
            <Input id="proj-slug" defaultValue="apex" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="proj-desc">Description</Label>
            <Textarea
              id="proj-desc"
              rows={3}
              defaultValue="Clean minimalist enterprise SaaS system with dual light/dark theme."
            />
          </div>
        </CardContent>
      </Card>

      {/* AI Orchestrator Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm">AI Model Routing</CardTitle>
              <CardDescription className="text-xs">
                Configure OpenRouter models used for generation stages.
              </CardDescription>
            </div>
            <Cpu size={16} className="text-amber-500" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="model-design">Design Intelligence Model</Label>
            <Select id="model-design" defaultValue="moonshotai/kimi-k2.6">
              <option value="moonshotai/kimi-k2.6">moonshotai/kimi-k2.6 (Default)</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="model-code">Component & Code Generator</Label>
            <Select id="model-code" defaultValue="deepseek/deepseek-v4.1-flash">
              <option value="deepseek/deepseek-v4.1-flash">deepseek/deepseek-v4.1-flash (Default)</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="model-fast">Fast Validation Model</Label>
            <Select id="model-fast" defaultValue="z-ai/glm-5.3-flash">
              <option value="z-ai/glm-5.3-flash">z-ai/glm-5.3-flash (Default)</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-sm text-red-600">Danger Zone</CardTitle>
          <CardDescription className="text-xs">
            Permanently delete this design system and all its token history.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <p className="text-xs text-[var(--text-secondary)]">
            This action cannot be undone. All snapshots will be removed.
          </p>
          <Button variant="danger" size="sm" className="gap-2 text-xs">
            <Trash2 size={13} />
            <span>Delete Design System</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
