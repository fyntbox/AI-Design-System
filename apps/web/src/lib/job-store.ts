import { CANONICAL_COMPONENTS, type ComponentSpecification } from '@ds-os/design-core'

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
  projectComponents: Map<string, ComponentSpecification[]> | undefined
}

export const activeJobs = globalForJobs.activeJobs ?? new Map<string, JobState>()
export const projectComponentsStore =
  globalForJobs.projectComponents ?? new Map<string, ComponentSpecification[]>()

if (process.env.NODE_ENV !== 'production') {
  globalForJobs.activeJobs = activeJobs
  globalForJobs.projectComponents = projectComponentsStore
}

export function getProjectComponents(projectId: string): ComponentSpecification[] {
  let list = projectComponentsStore.get(projectId)
  if (!list || list.length === 0) {
    // Check if any completed job has components for this project
    for (const job of activeJobs.values()) {
      if (job.projectId === projectId && job.output?.components?.length) {
        list = job.output.components
        break
      }
    }
  }

  if (!list || list.length === 0) {
    // Initialize with deep copy of canonical components
    list = JSON.parse(JSON.stringify(CANONICAL_COMPONENTS))
    projectComponentsStore.set(projectId, list!)
  }
  return list!
}

export function getProjectComponent(projectId: string, name: string): ComponentSpecification | undefined {
  const components = getProjectComponents(projectId)
  const norm = name.toLowerCase().trim()
  return components.find((c) => c.name.toLowerCase() === norm)
}

export function updateProjectComponent(
  projectId: string,
  name: string,
  updates: Partial<ComponentSpecification>
): ComponentSpecification {
  const components = getProjectComponents(projectId)
  const norm = name.toLowerCase().trim()
  const idx = components.findIndex((c) => c.name.toLowerCase() === norm)

  if (idx === -1) {
    const newComp: ComponentSpecification = {
      name,
      category: updates.category || 'actions',
      variants: updates.variants || ['default'],
      sizes: updates.sizes || ['md'],
      states: updates.states || ['default'],
      ...updates,
    } as ComponentSpecification
    components.push(newComp)
    projectComponentsStore.set(projectId, components)
    return newComp
  }

  const existing = components[idx]!
  const merged: ComponentSpecification = {
    ...existing,
    ...updates,
    dimensions: {
      ...existing.dimensions,
      ...updates.dimensions,
    },
    tokens: {
      ...existing.tokens,
      ...updates.tokens,
    },
    anatomy: {
      ...existing.anatomy,
      ...updates.anatomy,
    },
    accessibility: {
      ...existing.accessibility,
      ...updates.accessibility,
    },
  }

  components[idx] = merged
  projectComponentsStore.set(projectId, components)
  return merged
}
