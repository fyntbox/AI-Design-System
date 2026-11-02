export interface JobState {
  id: string
  projectId: string
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  progress: number
  stage: string
  message: string
  output?: any
  model?: string
  usage?: any
  latencyMs?: number
  createdAt: string
  completedAt?: string
  error?: string
}

// Global active jobs registry for the application
const globalForJobs = globalThis as unknown as {
  activeJobs: Map<string, JobState> | undefined
}

export const activeJobs = globalForJobs.activeJobs ?? new Map<string, JobState>()

if (process.env.NODE_ENV !== 'production') {
  globalForJobs.activeJobs = activeJobs
}
