import type { Metadata } from 'next'
import { Settings, Save, Key, Database, Cpu, CheckCircle2 } from 'lucide-react'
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

export const metadata: Metadata = { title: 'Workspace Settings' }

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--border-default)] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            <Settings size={14} />
            <span>Preferences</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Workspace Settings
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Global configurations, OpenRouter AI keys, and integration secrets.
          </p>
        </div>

        <Button size="md" className="gap-2 text-xs">
          <Save size={14} />
          <span>Save Changes</span>
        </Button>
      </div>

      {/* Workspace General */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Organization Details</CardTitle>
          <CardDescription className="text-xs">
            Identify your team workspace for multi-project synchronization.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ws-name">Workspace Name</Label>
            <Input id="ws-name" defaultValue="Design System OS Lab" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ws-email">Admin Contact</Label>
            <Input id="ws-email" defaultValue="dev@designsystem.internal" disabled />
          </div>
        </CardContent>
      </Card>

      {/* Infrastructure & AI Keys */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Infrastructure Status</CardTitle>
          <CardDescription className="text-xs">
            Backend services connected to this instance.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-[var(--radius-md)] bg-[var(--surface-secondary)]">
            <div className="flex items-center gap-2.5">
              <Key size={14} className="text-amber-500" />
              <div>
                <p className="font-semibold text-[var(--text-primary)]">OpenRouter API</p>
                <p className="text-[11px] text-[var(--text-secondary)]">Orchestrating Kimi k2.6 + DeepSeek v4.1 + GLM 5.3</p>
              </div>
            </div>
            <Badge variant="default" className="text-[10px]">Configured</Badge>
          </div>

          <div className="flex items-center justify-between p-3 rounded-[var(--radius-md)] bg-[var(--surface-secondary)]">
            <div className="flex items-center gap-2.5">
              <Database size={14} className="text-emerald-500" />
              <div>
                <p className="font-semibold text-[var(--text-primary)]">Supabase PostgreSQL</p>
                <p className="text-[11px] text-[var(--text-secondary)]">Prisma ORM schema with 12 models</p>
              </div>
            </div>
            <Badge variant="default" className="text-[10px]">Connected</Badge>
          </div>

          <div className="flex items-center justify-between p-3 rounded-[var(--radius-md)] bg-[var(--surface-secondary)]">
            <div className="flex items-center gap-2.5">
              <Cpu size={14} className="text-blue-500" />
              <div>
                <p className="font-semibold text-[var(--text-primary)]">MCP HTTP Server</p>
                <p className="text-[11px] text-[var(--text-secondary)]">Streamable SSE transport for IDE agents</p>
              </div>
            </div>
            <Badge variant="default" className="text-[10px]">Port 3001</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
