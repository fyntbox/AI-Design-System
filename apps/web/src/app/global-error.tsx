'use client'

import { AlertTriangle, RefreshCw } from 'lucide-react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center font-sans antialiased text-[#121212]">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-red-200 bg-red-50 mb-6">
          <AlertTriangle className="h-6 w-6 text-red-600" />
        </div>

        <p className="text-xs font-mono font-medium uppercase tracking-wider text-red-600 mb-2">
          Critical System Error
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-[#121212] mb-3">
          Application Failed to Load
        </h1>

        <p className="max-w-md text-sm text-[#4b5563] mb-6">
          {error.message || 'A critical layout error occurred in Design System OS.'}
        </p>

        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-md bg-[#121212] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#262626]"
        >
          <RefreshCw className="h-4 w-4" />
          Reload Application
        </button>
      </body>
    </html>
  )
}

