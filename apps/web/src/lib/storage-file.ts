import fs from 'fs'
import path from 'path'
import type { DesignSystemSpecification, ComponentSpecification, MotionFoundations } from '@ds-os/design-core'
import type { ProjectRecord } from './project-store'

export function getMonorepoRoot(): string {
  let cur = process.cwd()
  while (cur && cur !== path.dirname(cur)) {
    if (
      fs.existsSync(path.join(cur, 'pnpm-workspace.yaml')) ||
      fs.existsSync(path.join(cur, 'turbo.json')) ||
      (fs.existsSync(path.join(cur, 'packages')) && fs.existsSync(path.join(cur, 'apps')))
    ) {
      return cur.replace(/\\/g, '/')
    }
    cur = path.dirname(cur)
  }
  return process.cwd().replace(/[\\/]apps[\\/][^\\/]+$/, '').replace(/\\/g, '/')
}

function getDataDir(): string {
  const root = getMonorepoRoot()
  const rootData = path.resolve(root, '.data')
  if (!fs.existsSync(rootData)) {
    try {
      fs.mkdirSync(rootData, { recursive: true })
    } catch {}
  }

  // Also check if legacy apps/web/.data exists and migrate files
  const webData = path.resolve(root, 'apps/web/.data')
  if (fs.existsSync(webData) && webData !== rootData) {
    try {
      // Sync projects.json if root doesn't have it or has fewer
      const webProjectsFile = path.resolve(webData, 'projects.json')
      const rootProjectsFile = path.resolve(rootData, 'projects.json')
      if (fs.existsSync(webProjectsFile) && fs.existsSync(rootProjectsFile)) {
        try {
          const webP = JSON.parse(fs.readFileSync(webProjectsFile, 'utf8'))
          const rootP = JSON.parse(fs.readFileSync(rootProjectsFile, 'utf8'))
          if (Array.isArray(webP) && Array.isArray(rootP)) {
            const map = new Map<string, any>()
            rootP.forEach((p: any) => map.set(p.id, p))
            webP.forEach((p: any) => {
              if (!map.has(p.id)) map.set(p.id, p)
            })
            const merged = Array.from(map.values())
            fs.writeFileSync(rootProjectsFile, JSON.stringify(merged, null, 2), 'utf8')
            fs.writeFileSync(webProjectsFile, JSON.stringify(merged, null, 2), 'utf8')
          }
        } catch {}
      } else if (fs.existsSync(webProjectsFile) && !fs.existsSync(rootProjectsFile)) {
        fs.copyFileSync(webProjectsFile, rootProjectsFile)
      }

      // Sync specs
      const webSpecs = path.resolve(webData, 'specs')
      const rootSpecs = path.resolve(rootData, 'specs')
      if (fs.existsSync(webSpecs)) {
        if (!fs.existsSync(rootSpecs)) fs.mkdirSync(rootSpecs, { recursive: true })
        for (const file of fs.readdirSync(webSpecs)) {
          const src = path.resolve(webSpecs, file)
          const dest = path.resolve(rootSpecs, file)
          if (!fs.existsSync(dest) && fs.statSync(src).isFile()) {
            fs.copyFileSync(src, dest)
          }
        }
      }
    } catch {}
  }

  return rootData
}

function getPaths() {
  const dataDir = getDataDir()
  return {
    dataDir,
    specsDir: path.resolve(dataDir, 'specs'),
    componentsDir: path.resolve(dataDir, 'components'),
    motionDir: path.resolve(dataDir, 'motion'),
    projectsFile: path.resolve(dataDir, 'projects.json'),
  }
}

function ensureDirectories() {
  try {
    const { dataDir, specsDir, componentsDir, motionDir } = getPaths()
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
    if (!fs.existsSync(specsDir)) fs.mkdirSync(specsDir, { recursive: true })
    if (!fs.existsSync(componentsDir)) fs.mkdirSync(componentsDir, { recursive: true })
    if (!fs.existsSync(motionDir)) fs.mkdirSync(motionDir, { recursive: true })
  } catch (err) {
    console.warn('[StorageFile] Could not create data directories:', err)
  }
}

export function loadProjectsFromDisk(): ProjectRecord[] {
  ensureDirectories()
  try {
    const { projectsFile } = getPaths()
    if (fs.existsSync(projectsFile)) {
      const content = fs.readFileSync(projectsFile, 'utf8')
      if (content && content.trim()) {
        const parsed = JSON.parse(content)
        if (Array.isArray(parsed)) return parsed
      }
    }
  } catch (err) {
    console.warn('[StorageFile] Failed to read projects.json:', err)
  }
  return []
}

export function saveProjectsToDisk(projects: ProjectRecord[]): void {
  ensureDirectories()
  try {
    const { projectsFile } = getPaths()
    fs.writeFileSync(projectsFile, JSON.stringify(projects, null, 2), 'utf8')
  } catch (err) {
    console.warn('[StorageFile] Failed to save projects.json:', err)
  }
}

export function saveProjectToDisk(project: ProjectRecord): void {
  const existing = loadProjectsFromDisk()
  const idx = existing.findIndex((p) => p.id === project.id)
  if (idx >= 0) {
    existing[idx] = project
  } else {
    existing.unshift(project)
  }
  saveProjectsToDisk(existing)
}

export function deleteProjectFromDisk(projectId: string): void {
  const existing = loadProjectsFromDisk()
  const filtered = existing.filter((p) => p.id !== projectId)
  saveProjectsToDisk(filtered)

  try {
    const { specsDir } = getPaths()
    const specFile = path.resolve(specsDir, `${projectId}.json`)
    if (fs.existsSync(specFile)) fs.unlinkSync(specFile)
  } catch {}
}

export function saveSpecToDisk(projectId: string, spec: DesignSystemSpecification): void {
  ensureDirectories()
  try {
    const { specsDir } = getPaths()
    const filePath = path.resolve(specsDir, `${projectId}.json`)
    fs.writeFileSync(filePath, JSON.stringify(spec, null, 2), 'utf8')
  } catch (err) {
    console.warn(`[StorageFile] Failed to save spec for ${projectId}:`, err)
  }
}

export function slugifyProjectName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'design-system'
}

export function loadSpecFromDisk(projectId: string): DesignSystemSpecification | null {
  ensureDirectories()
  try {
    const { specsDir } = getPaths()
    let filePath = path.resolve(specsDir, `${projectId}.json`)
    if (!fs.existsSync(filePath)) {
      const projects = loadProjectsFromDisk()
      const match = projects.find(
        (p) =>
          p.id === projectId ||
          slugifyProjectName(p.name) === slugifyProjectName(projectId) ||
          slugifyProjectName(p.id) === slugifyProjectName(projectId)
      )
      if (match) {
        const altA = path.resolve(specsDir, `${match.id}.json`)
        const altB = path.resolve(specsDir, `${slugifyProjectName(match.name)}.json`)
        if (fs.existsSync(altA)) filePath = altA
        else if (fs.existsSync(altB)) filePath = altB
      }
    }
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8')
      return JSON.parse(content)
    }
  } catch (err) {
    console.warn(`[StorageFile] Failed to load spec for ${projectId}:`, err)
  }
  return null
}

export function saveComponentsToDisk(projectId: string, components: ComponentSpecification[]): void {
  ensureDirectories()
  try {
    const { componentsDir } = getPaths()
    const filePath = path.resolve(componentsDir, `${projectId}.json`)
    fs.writeFileSync(filePath, JSON.stringify(components, null, 2), 'utf8')
  } catch (err) {
    console.warn(`[StorageFile] Failed to save components for ${projectId}:`, err)
  }
}

export function loadComponentsFromDisk(projectId: string): ComponentSpecification[] | null {
  ensureDirectories()
  try {
    const { componentsDir } = getPaths()
    let filePath = path.resolve(componentsDir, `${projectId}.json`)
    if (!fs.existsSync(filePath)) {
      const projects = loadProjectsFromDisk()
      const match = projects.find(
        (p) =>
          p.id === projectId ||
          slugifyProjectName(p.name) === slugifyProjectName(projectId) ||
          slugifyProjectName(p.id) === slugifyProjectName(projectId)
      )
      if (match) {
        const altA = path.resolve(componentsDir, `${match.id}.json`)
        const altB = path.resolve(componentsDir, `${slugifyProjectName(match.name)}.json`)
        if (fs.existsSync(altA)) filePath = altA
        else if (fs.existsSync(altB)) filePath = altB
      }
    }
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8')
      return JSON.parse(content)
    }
  } catch (err) {
    console.warn(`[StorageFile] Failed to load components for ${projectId}:`, err)
  }
  return null
}

export function saveMotionToDisk(projectId: string, motion: MotionFoundations): void {
  ensureDirectories()
  try {
    const { motionDir } = getPaths()
    const filePath = path.resolve(motionDir, `${projectId}.json`)
    fs.writeFileSync(filePath, JSON.stringify(motion, null, 2), 'utf8')
  } catch (err) {
    console.warn(`[StorageFile] Failed to save motion for ${projectId}:`, err)
  }
}

export function loadMotionFromDisk(projectId: string): MotionFoundations | null {
  ensureDirectories()
  try {
    const { motionDir } = getPaths()
    let filePath = path.resolve(motionDir, `${projectId}.json`)
    if (!fs.existsSync(filePath)) {
      const projects = loadProjectsFromDisk()
      const match = projects.find(
        (p) =>
          p.id === projectId ||
          slugifyProjectName(p.name) === slugifyProjectName(projectId) ||
          slugifyProjectName(p.id) === slugifyProjectName(projectId)
      )
      if (match) {
        const altA = path.resolve(motionDir, `${match.id}.json`)
        const altB = path.resolve(motionDir, `${slugifyProjectName(match.name)}.json`)
        if (fs.existsSync(altA)) filePath = altA
        else if (fs.existsSync(altB)) filePath = altB
      }
    }
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8')
      return JSON.parse(content)
    }
  } catch (err) {
    console.warn(`[StorageFile] Failed to load motion for ${projectId}:`, err)
  }
  return null
}
