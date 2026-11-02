import {
  CANONICAL_COMPONENTS,
  type ComponentSpecification,
  type MotionFoundations,
  type MotionSpecification,
} from '@ds-os/design-core'
import { generateMotionFoundations } from '@ds-os/design-tokens'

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
  projectMotion: Map<string, MotionFoundations> | undefined
}

export const activeJobs = globalForJobs.activeJobs ?? new Map<string, JobState>()
export const projectComponentsStore =
  globalForJobs.projectComponents ?? new Map<string, ComponentSpecification[]>()
export const projectMotionStore =
  globalForJobs.projectMotion ?? new Map<string, MotionFoundations>()

if (process.env.NODE_ENV !== 'production') {
  globalForJobs.activeJobs = activeJobs
  globalForJobs.projectComponents = projectComponentsStore
  globalForJobs.projectMotion = projectMotionStore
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

export function getProjectMotion(projectId: string): MotionFoundations {
  let motion = projectMotionStore.get(projectId)
  if (!motion) {
    for (const job of activeJobs.values()) {
      if (job.projectId === projectId && job.output?.motion) {
        motion = job.output.motion
        break
      }
    }
  }
  if (!motion) {
    motion = generateMotionFoundations()
    projectMotionStore.set(projectId, motion)
  }
  return motion
}

export function updateProjectMotion(
  projectId: string,
  updates: Partial<MotionFoundations>
): MotionFoundations {
  const current = getProjectMotion(projectId)
  const merged: MotionFoundations = {
    ...current,
    ...updates,
    durations: { ...current.durations, ...updates.durations },
    easings: { ...current.easings, ...updates.easings },
    springs: { ...current.springs, ...updates.springs },
  }
  projectMotionStore.set(projectId, merged)
  return merged
}

export function updateProjectMotionSpec(
  projectId: string,
  specName: string,
  updates: Partial<MotionSpecification>
): MotionSpecification {
  const current = getProjectMotion(projectId)
  const specs = [...(current.specifications || [])]
  const idx = specs.findIndex((s) => s.name === specName)

  if (idx === -1) {
    const newSpec = {
      name: specName,
      trigger: 'hover',
      duration: '150ms',
      ...updates,
    } as MotionSpecification
    specs.push(newSpec)
    current.specifications = specs
    projectMotionStore.set(projectId, current)
    return newSpec
  }

  const existing = specs[idx]!
  const merged: MotionSpecification = {
    ...existing,
    ...updates,
    initial: { ...existing.initial, ...updates.initial },
    animate: { ...existing.animate, ...updates.animate },
    exit: { ...existing.exit, ...updates.exit },
    spring: updates.spring || existing.spring,
    reducedMotion: {
      disabled: updates.reducedMotion?.disabled ?? existing.reducedMotion?.disabled ?? false,
      fallbackAnimation:
        updates.reducedMotion?.fallbackAnimation || existing.reducedMotion?.fallbackAnimation,
    },
  }
  specs[idx] = merged
  current.specifications = specs
  projectMotionStore.set(projectId, current)
  return merged
}
