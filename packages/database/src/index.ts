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

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

