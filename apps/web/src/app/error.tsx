'use client'

import { useEffect } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log error to monitoring if configured
    console.error('Application runtime error:', error)
  }, [error])

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-red-200 bg-red-50 mb-6">
        <AlertCircle className="h-6 w-6 text-red-600" />
      </div>

      <p className="text-xs font-mono font-medium uppercase tracking-wider text-red-600 mb-2">
        Execution Error
      </p>

      <h1 className="text-2xl font-bold tracking-tight text-text-primary mb-3">
        Something went wrong
      </h1>

      <p className="max-w-md text-sm text-text-secondary mb-6">
        {error.message || 'An unexpected error occurred while rendering this page.'}
      </p>

      {error.digest && (
        <p className="font-mono text-xs text-text-tertiary mb-6">
          Digest: {error.digest}
        </p>
      )}

      <button
        onClick={() => reset()}
        className="inline-flex items-center gap-2 rounded-md bg-[#121212] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#262626]"
      >
        <RefreshCw className="h-4 w-4" />
        Try Again
      </button>
    </div>
  )
}

