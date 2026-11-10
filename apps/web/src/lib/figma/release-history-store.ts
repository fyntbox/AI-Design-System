import fs from 'node:fs'
import path from 'node:path'

export interface FigmaReleaseRecord {
  id: string
  projectId: string
  version: string
  semverIncrement: 'PATCH' | 'MINOR' | 'MAJOR'
  publishedAt: string
  publisher: string
  targetFileKey?: string
  targetFileName?: string
  validationScore: number
  validationStatus: 'PASSED' | 'WARNINGS' | 'FAILED'
  changesSummary: string
  totalVariables: number
  totalComponents: number
  reportId?: string
}

const STORAGE_DIR = path.join(process.cwd(), '.storage')
const STORAGE_FILE = path.join(STORAGE_DIR, 'figma-releases.json')

function ensureDir() {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true })
  }
}

function loadReleases(): FigmaReleaseRecord[] {
  try {
    ensureDir()
    if (fs.existsSync(STORAGE_FILE)) {
      const raw = fs.readFileSync(STORAGE_FILE, 'utf8')
      return JSON.parse(raw)
    }
  } catch (e) {
    // Fallback
  }
  return []
}

function saveReleases(list: FigmaReleaseRecord[]) {
  try {
    ensureDir()
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(list, null, 2), 'utf8')
  } catch (e) {
    console.error('Failed to persist figma release history to disk:', e)
  }
}

let memoryReleases = loadReleases()

/**
 * Returns release history for a project (ordered latest first).
 */
export function getFigmaReleaseHistory(projectId: string): FigmaReleaseRecord[] {
  return memoryReleases
    .filter((r) => r.projectId === projectId)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
}

/**
 * Records a new Figma publication release in the audit log.
 */
export function recordFigmaRelease(release: FigmaReleaseRecord): void {
  memoryReleases.unshift(release)
  saveReleases(memoryReleases)
}

