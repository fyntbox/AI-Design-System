import { prisma } from '../packages/database/src/index';
import fs from 'fs';
import path from 'path';

async function clearDb() {
  console.log('--- Clearing Database & Local Project Storage ---');

  // 1. Clear Prisma Database
  try {
    const projectCount = await prisma.project.count();
    console.log(`Current DB projects count: ${projectCount}`);
    if (projectCount > 0) {
      // Delete child records first if foreign keys exist
      try { await (prisma as any).designSystemVersion?.deleteMany({}); } catch {}
      try { await (prisma as any).componentDefinition?.deleteMany({}); } catch {}
      try { await (prisma as any).designToken?.deleteMany({}); } catch {}
      try { await (prisma as any).designSystem?.deleteMany({}); } catch {}
      try { await (prisma as any).generationJob?.deleteMany({}); } catch {}
      const res = await prisma.project.deleteMany({});
      console.log(`Deleted ${res.count} project(s) from Prisma database.`);
    } else {
      console.log('Prisma database is already empty.');
    }
  } catch (err: any) {
    console.warn('Prisma DB clear notice:', err.message);
  } finally {
    try {
      await prisma.$disconnect();
    } catch {}
  }

  // 2. Clear Local .data storage files
  const root = path.resolve(__dirname, '..');
  const rootProjectsJson = path.resolve(root, '.data/projects.json');
  const webProjectsJson = path.resolve(root, 'apps/web/.data/projects.json');

  if (fs.existsSync(rootProjectsJson)) {
    fs.writeFileSync(rootProjectsJson, '[]\n', 'utf8');
    console.log('Cleared .data/projects.json');
  }

  if (fs.existsSync(webProjectsJson)) {
    fs.writeFileSync(webProjectsJson, '[]\n', 'utf8');
    console.log('Cleared apps/web/.data/projects.json');
  }

  // Clear specs directory in .data if desired or keep folder
  const specsDir = path.resolve(root, '.data/specs');
  if (fs.existsSync(specsDir)) {
    const files = fs.readdirSync(specsDir);
    for (const f of files) {
      try {
        fs.unlinkSync(path.join(specsDir, f));
      } catch {}
    }
    console.log(`Cleared ${files.length} spec file(s) from .data/specs/`);
  }

  console.log('--- Finished Clearing Database & Local Storage ---');
}

clearDb().catch(console.error);
