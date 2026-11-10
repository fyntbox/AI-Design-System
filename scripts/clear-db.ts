import { prisma } from '../packages/database/src/index'
import fs from 'node:fs'
import path from 'node:path'

async function clearDatabase() {
  console.log('Connecting to database to clear data...')
  
  // Clear in order of foreign key dependencies
  const deletes = [
    prisma.syncJob.deleteMany().catch(() => ({ count: 0 })),
    prisma.mcpConnection.deleteMany().catch(() => ({ count: 0 })),
    prisma.export.deleteMany().catch(() => ({ count: 0 })),
    prisma.integration.deleteMany().catch(() => ({ count: 0 })),
    prisma.generationJob.deleteMany().catch(() => ({ count: 0 })),
    prisma.motionSpecification.deleteMany().catch(() => ({ count: 0 })),
    prisma.componentDefinition.deleteMany().catch(() => ({ count: 0 })),
    prisma.designToken.deleteMany().catch(() => ({ count: 0 })),
    prisma.designSystemVersion.deleteMany().catch(() => ({ count: 0 })),
    prisma.designSystem.deleteMany().catch(() => ({ count: 0 })),
    prisma.project.deleteMany().catch(() => ({ count: 0 })),
    prisma.workspaceMember.deleteMany().catch(() => ({ count: 0 })),
    prisma.workspace.deleteMany().catch(() => ({ count: 0 })),
    prisma.user.deleteMany().catch(() => ({ count: 0 })),
  ]

  for (const del of deletes) {
    const res = await del
    console.log(`Deleted records:`, res)
  }

  // Clear local file stores in .data and apps/web/.data
  const dataDirs = [
    path.resolve(process.cwd(), '.data'),
    path.resolve(process.cwd(), 'apps/web/.data'),
  ]

  for (const dir of dataDirs) {
    if (fs.existsSync(dir)) {
      try {
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(path.join(dir, 'projects.json'), '[]', 'utf8')
        console.log(`Cleared local disk cache in ${dir}`)
      } catch (err) {
        console.warn(`Could not clear ${dir}:`, err)
      }
    }
  }

  console.log('Database and disk caches cleared successfully and made completely fresh.')
}

clearDatabase()
  .catch((err) => {
    console.error('Failed to clear database:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
