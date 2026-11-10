import { redirect } from 'next/navigation'

export const dynamic = 'force-dynamic'

/**
 * Root page — redirect to dashboard.
 * When real auth is added, redirect unauthenticated users to /login first.
 */
export default function RootPage() {
  redirect('/dashboard')
}
