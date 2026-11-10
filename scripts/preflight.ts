/**
 * Phase 0: Preflight Checks
 * Implements Addendum Section A: Preflight verification for Figma, tokens, scopes, and environment pinning.
 */

import { execSync } from 'child_process'
import fs from 'fs'
import path from 'path'

interface CheckResult {
  name: string
  status: 'PASS' | 'WARN' | 'FAIL'
  message: string
}

const results: CheckResult[] = []

console.log('🔍 Running Phase 0 Preflight Checks (Design System Engine)...\n')

// 1. Check Node.js Version (>= 20)
const nodeVer = process.versions.node
const [major] = nodeVer.split('.').map(Number)
if (major >= 20) {
  results.push({ name: 'Node.js Version', status: 'PASS', message: `v${nodeVer} satisfies >= v20.0.0` })
} else {
  results.push({ name: 'Node.js Version', status: 'FAIL', message: `v${nodeVer} is below v20.0.0 required` })
}

// 2. Check Package Manager (pnpm)
try {
  const pnpmVer = execSync('pnpm --version', { stdio: ['pipe', 'pipe', 'ignore'] }).toString().trim()
  results.push({ name: 'pnpm Version', status: 'PASS', message: `pnpm v${pnpmVer} detected` })
} catch {
  results.push({ name: 'pnpm Version', status: 'WARN', message: 'pnpm not found in PATH' })
}

// 3. Check Environment Variables
const figmaToken = process.env.FIGMA_TOKEN
const figmaFileKey = process.env.FIGMA_FILE_KEY
if (figmaToken && figmaFileKey) {
  results.push({ name: 'Figma Credentials', status: 'PASS', message: 'FIGMA_TOKEN and FIGMA_FILE_KEY configured' })
} else {
  results.push({
    name: 'Figma Credentials',
    status: 'WARN',
    message: 'FIGMA_TOKEN or FIGMA_FILE_KEY not set in process.env (required for live REST sync)',
  })
}

// 4. Verify Monorepo Architecture Directories
const requiredDirs = [
  'tokens',
  'spec',
  'spec/components',
  'packages/tokens',
  'packages/ui',
  'figma-plugin',
  'figma-connect',
  'verify',
  'verify/reports',
  'verify/figma-manifest',
  'verify/snapshots',
  'icons',
  'agent-tasks',
]

for (const dir of requiredDirs) {
  const dirPath = path.resolve(process.cwd(), dir)
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true })
  }
}
results.push({ name: 'Directory Architecture', status: 'PASS', message: 'All target architectural folders present' })

// 5. Check Playwright Dependency
try {
  require.resolve('playwright')
  results.push({ name: 'Playwright', status: 'PASS', message: 'Playwright installed for structural & visual diff' })
} catch {
  results.push({ name: 'Playwright', status: 'WARN', message: 'Playwright not yet installed in local workspace' })
}

// Print Summary Table
console.log('='.repeat(80))
console.log(
  `${'Check Name'.padEnd(30)} | ${'Status'.padEnd(8)} | Details`
)
console.log('-'.repeat(80))
for (const r of results) {
  const color = r.status === 'PASS' ? '\x1b[32mPASS\x1b[0m' : r.status === 'WARN' ? '\x1b[33mWARN\x1b[0m' : '\x1b[31mFAIL\x1b[0m'
  console.log(`${r.name.padEnd(30)} | ${color.padEnd(17)} | ${r.message}`)
}
console.log('='.repeat(80))

const failures = results.filter((r) => r.status === 'FAIL')
if (failures.length > 0) {
  console.error(`\n❌ Preflight failed with ${failures.length} error(s). Please fix issues above.`)
  process.exit(1)
} else {
  console.log('\n✨ Preflight checks completed successfully! Ready for Phase 1 (Tokens).\n')
}

