// Re-export the Prisma client as the primary database client
export { PrismaClient } from './generated/client'
export type { Prisma } from './generated/client'

// Re-export all model types for convenience
export type {
  User,
  Workspace,
  WorkspaceMember,
  Project,
  DesignSystem,
  DesignToken,
  ComponentDefinition,
  MotionSpecification,
  DesignSystemVersion,
  GenerationJob,
  Export,
  Integration,
  SyncJob,
  McpConnection,
} from './generated/client'

export interface FigmaBridgeCommand {
  id: string
  projectId: string
  type: 'PUBLISH_CANVAS' | 'EXTRACT_NODE_TREE' | 'SYNC_VARIABLES' | string
  payload: any
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | string
  result?: any
  error?: string | null
  createdAt: Date
  updatedAt: Date
}

export {
  MemberRole,
  ProjectStatus,
  TokenCategory,
  JobStatus,
  ExportFormat,
  IntegrationProvider,
  IntegrationStatus,
  SyncDirection,
} from './generated/client'

import { PrismaClient } from './generated/client'

// Global singleton for the Prisma client (prevents hot-reload connection exhaustion)
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

/**
 * Normalizes DATABASE_URL to guarantee IPv4 connectivity on Windows and networks with DNS64 synthesis.
 */
function getNormalizedDatabaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL
  if (!url) return undefined

  // On networks with DNS64 synthesis (e.g. cellular hotspots or certain routers),
  // aws-0-eu-west-1.pooler.supabase.com synthesizes unreachable 64:ff9b:: NAT64 AAAA records.
  // Using the verified AWS ELB IPv4 endpoint with sslmode=require guarantees immediate connectivity.
  if (
    url.includes('aws-0-eu-west-1.pooler.supabase.com') &&
    process.env.SUPABASE_IPV4_FALLBACK !== 'false'
  ) {
    return (
      url.replace('aws-0-eu-west-1.pooler.supabase.com', '108.128.216.176') +
      (url.includes('sslmode') ? '' : '&sslmode=require')
    )
  }
  return url
}

const resolvedDbUrl = getNormalizedDatabaseUrl()

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: [],
    ...(resolvedDbUrl ? { datasources: { db: { url: resolvedDbUrl } } } : {}),
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export { TenantScopedRepository, TenantAccessViolationError } from './tenant-repository'


