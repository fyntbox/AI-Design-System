import type { Metadata } from 'next'
import { Component, Sparkles, SlidersHorizontal, Eye } from 'lucide-react'
import {
  Button,
  Input,
  Textarea,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
} from '@ds-os/ui'

export const metadata: Metadata = { title: 'Component Studio' }

export default async function ComponentsPage({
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
            <Component size={14} />
            <span>Component Studio</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Component Library & Playground
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Interactive component previews rendering canonical token decisions in real time.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            24 Components Spec&apos;d
          </Badge>
        </div>
      </div>

      {/* Button Anatomy & Variants */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm">Action Component: Button</CardTitle>
              <CardDescription className="text-xs">
                Tokens: `color/action/primary`, `radius/md`, `space/3`.
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-[10px]">
              Actions Category
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Variants:</span>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="md">
                Primary Button
              </Button>
              <Button variant="secondary" size="md">
                Secondary Button
              </Button>
              <Button variant="outline" size="md">
                Outline Button
              </Button>
              <Button variant="ghost" size="md">
                Ghost Button
              </Button>
              <Button variant="danger" size="md">
                Destructive Action
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Sizes:</span>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Small (32px)</Button>
              <Button size="md">Medium (36px)</Button>
              <Button size="lg">Large (40px)</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form Controls: Input & Textarea */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Form Controls: Inputs & Fields</CardTitle>
          <CardDescription className="text-xs">
            Accessible input anatomy with focus ring and label states.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 max-w-xl">
          <div className="space-y-1.5">
            <Label htmlFor="demo-input" required>
              Workspace Project Name
            </Label>
            <Input id="demo-input" placeholder="Enter system name..." defaultValue="Apex System" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="demo-desc">Component Documentation</Label>
            <Textarea
              id="demo-desc"
              rows={3}
              placeholder="Write a brief overview..."
              defaultValue="Standard input with clean border and focus states."
            />
          </div>
        </CardContent>
      </Card>

      {/* Badges & Indicators */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Feedback & Status: Badges</CardTitle>
          <CardDescription className="text-xs">
            Semantic status indicators for workflows and data displays.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="default">Primary Badge</Badge>
            <Badge variant="secondary">Secondary Badge</Badge>
            <Badge variant="outline">Outline Badge</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
