import Link from 'next/link'
import { Layers, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-border-default bg-surface-secondary mb-6">
        <Layers className="h-6 w-6 text-text-primary" />
      </div>
      
      <p className="text-xs font-mono font-medium uppercase tracking-wider text-text-tertiary mb-2">
        404 &mdash; Not Found
      </p>
      
      <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl mb-3">
        Page or Resource Not Found
      </h1>
      
      <p className="max-w-md text-sm text-text-secondary mb-8">
        The requested design system resource, asset, or page does not exist or has been relocated.
      </p>

      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 rounded-md bg-[#121212] px-4 py-2 text-sm font-medium text-white !text-white transition-colors hover:bg-[#262626] [&_*]:text-white"
      >
        <ArrowLeft className="h-4 w-4 text-white" />
        <span className="text-white">Return to Dashboard</span>
      </Link>
    </div>
  )
}
