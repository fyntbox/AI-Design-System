import type { Metadata } from 'next'
import Link from 'next/link'
import { Layers, ArrowRight, ShieldCheck } from 'lucide-react'
import {
  Button,
  Input,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@ds-os/ui'

export const metadata: Metadata = {
  title: 'Sign In',
}

/**
 * Empty login page — placeholder only.
 * No real authentication is implemented yet (as specified).
 * A stubbed dev session is used throughout the app.
 */
export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4 py-12 select-none">
      <div className="w-full max-w-sm space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-lg)] bg-[var(--action-primary)] text-white shadow-xs mb-3">
            <Layers size={22} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Design System OS
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            AI-Native Platform for Modern Design Systems
          </p>
        </div>

        {/* Login Card */}
        <Card className="shadow-xs">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-base font-semibold">Sign in to workspace</CardTitle>
            <CardDescription className="text-xs">
              Authentication is stubbed for development. Continue to dashboard directly.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Workspace Email</Label>
              <Input
                id="email"
                type="email"
                value="dev@designsystem.internal"
                readOnly
                disabled
                className="bg-[var(--surface-secondary)] text-[var(--text-secondary)] cursor-not-allowed"
              />
            </div>

            <Button asChild size="lg" className="w-full gap-2">
              <Link href="/dashboard">
                <span>Enter Workspace</span>
                <ArrowRight size={14} />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Development Mode Notice */}
        <div className="flex items-center justify-center gap-2 text-center text-xs text-[var(--text-tertiary)]">
          <ShieldCheck size={14} className="text-emerald-500" />
          <span>Local Developer Session Active (DEV_USER_ID)</span>
        </div>
      </div>
    </div>
  )
}
