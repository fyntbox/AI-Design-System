import fs from 'node:fs'
import path from 'node:path'
import { encryptToken, decryptToken } from '@ds-os/figma-adapter'

export type FigmaConnectionStatus =
  | 'NOT_CONNECTED'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'SYNCING'
  | 'SYNC_CONFLICT'
  | 'ERROR'

export interface FigmaUserInfo {
  id: string
  email: string
  handle: string
  img_url?: string
}

export interface FigmaSelectedFile {
  key: string
  name: string
  lastModified?: string
  thumbnailUrl?: string
  version?: string
}

export interface FigmaConnectionRecord {
  id: string
  projectId: string
  status: FigmaConnectionStatus
  encryptedAccessToken?: string
  encryptedRefreshToken?: string
  expiresAt?: string
  user?: FigmaUserInfo
  selectedFile?: FigmaSelectedFile
  lastSyncedAt?: string
  errorMessage?: string
  createdAt: string
  updatedAt: string
}

export interface PublicFigmaConnectionState {
  projectId: string
  status: FigmaConnectionStatus
  user?: FigmaUserInfo
  selectedFile?: FigmaSelectedFile
  lastSyncedAt?: string
  errorMessage?: string
  connected: boolean
}

const STORAGE_DIR = path.join(process.cwd(), '.storage')
const STORAGE_FILE = path.join(STORAGE_DIR, 'figma-connections.json')

function ensureDir() {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true })
  }
}

function loadFromDisk(): Map<string, FigmaConnectionRecord> {
  const map = new Map<string, FigmaConnectionRecord>()
  try {
    ensureDir()
    if (fs.existsSync(STORAGE_FILE)) {
      const raw = fs.readFileSync(STORAGE_FILE, 'utf8')
      const array: FigmaConnectionRecord[] = JSON.parse(raw)
      for (const item of array) {
        map.set(item.projectId, item)
      }
    }
  } catch (e) {
    // Graceful fallback to empty map
  }
  return map
}

function saveToDisk(map: Map<string, FigmaConnectionRecord>) {
  try {
    ensureDir()
    const array = Array.from(map.values())
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(array, null, 2), 'utf8')
  } catch (e) {
    console.error('Failed to persist figma connection record to disk:', e)
  }
}

const memoryStore = loadFromDisk()

/**
 * Retrieves the connection record for a project.
 */
export function getFigmaConnection(projectId: string): FigmaConnectionRecord | null {
  return memoryStore.get(projectId) || null
}

/**
 * Saves or updates a project's Figma connection record.
 */
export function saveFigmaConnection(record: FigmaConnectionRecord): void {
  record.updatedAt = new Date().toISOString()
  memoryStore.set(record.projectId, record)
  saveToDisk(memoryStore)
}

/**
 * Removes a project's Figma connection.
 */
export function removeFigmaConnection(projectId: string): void {
  memoryStore.delete(projectId)
  saveToDisk(memoryStore)
}

/**
 * Retrieves the decrypted access token for API calls.
 */
export function getDecryptedAccessToken(projectId: string): string | null {
  const record = getFigmaConnection(projectId)
  if (!record || !record.encryptedAccessToken) return null
  try {
    return decryptToken(record.encryptedAccessToken)
  } catch (e) {
    console.error('Error decrypting Figma access token:', e)
    return null
  }
}

/**
 * Returns safe connection state without exposing raw or encrypted tokens.
 */
export function getPublicFigmaConnectionState(projectId: string): PublicFigmaConnectionState {
  const record = getFigmaConnection(projectId)
  if (!record || record.status === 'NOT_CONNECTED') {
    return {
      projectId,
      status: 'NOT_CONNECTED',
      connected: false,
    }
  }

  return {
    projectId,
    status: record.status,
    connected: record.status === 'CONNECTED' || record.status === 'SYNCING',
    user: record.user,
    selectedFile: record.selectedFile,
    lastSyncedAt: record.lastSyncedAt,
    errorMessage: record.errorMessage,
  }
}

