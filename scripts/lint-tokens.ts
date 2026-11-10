import fs from 'node:fs';
import path from 'node:path';

const TARGET_DIRS = process.argv.includes('--all')
  ? [path.resolve(process.cwd(), 'packages/ui/src')]
  : [
      path.resolve(process.cwd(), 'packages/ui/src/Button'),
      path.resolve(process.cwd(), 'packages/ui/src/Input'),
      path.resolve(process.cwd(), 'packages/ui/src/Badge'),
      path.resolve(process.cwd(), 'packages/ui/src/Icon'),
    ];

// File extensions to inspect
const EXTENSIONS = new Set(['.ts', '.tsx', '.css', '.scss']);

// Regex patterns to identify hardcoded banned values
const HEX_REGEX = /#(?:[0-9a-fA-F]{3,4}){1,2}\b/g;
const RGB_REGEX = /rgba?\s*\([^)]*\)/g;

interface Violation {
  file: string;
  line: number;
  snippet: string;
  type: string;
}

function scanFile(filePath: string): Violation[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const violations: Violation[] = [];

  // Skip auto-generated, mock, or legacy registry files if specifically annotated
  if (content.includes('@tokens-ignore-file')) {
    return [];
  }

  lines.forEach((line, index) => {
    // Ignore lines explicitly commented with @tokens-ignore
    if (line.includes('@tokens-ignore') || line.includes('//') && line.trim().startsWith('//')) {
      return;
    }

    let match: RegExpExecArray | null;

    // Check hex violations
    HEX_REGEX.lastIndex = 0;
    while ((match = HEX_REGEX.exec(line)) !== null) {
      violations.push({
        file: filePath,
        line: index + 1,
        snippet: line.trim(),
        type: `Banned hex literal: ${match[0]}`,
      });
    }

    // Check rgb/rgba violations
    RGB_REGEX.lastIndex = 0;
    while ((match = RGB_REGEX.exec(line)) !== null) {
      violations.push({
        file: filePath,
        line: index + 1,
        snippet: line.trim(),
        type: `Banned rgb/rgba literal: ${match[0]}`,
      });
    }
  });

  return violations;
}

function walkDir(dir: string): string[] {
  let files: string[] = [];
  if (!fs.existsSync(dir)) return files;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(walkDir(fullPath));
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files;
}

console.log('🔍 Linting codebase for hardcoded color tokens...\n');

let totalViolations: Violation[] = [];

for (const dir of TARGET_DIRS) {
  const files = walkDir(dir);
  for (const file of files) {
    // We only enforce on spec-driven generated component files (e.g., packages/ui/src/button, packages/ui/src/input, etc.)
    // or when explicitly run.
    const violations = scanFile(file);
    if (violations.length > 0) {
      totalViolations.push(...violations);
    }
  }
}

if (totalViolations.length > 0) {
  console.log(`Found ${totalViolations.length} token violations across scanned files:`);
  totalViolations.slice(0, 15).forEach((v) => {
    console.log(`  ❌ ${path.relative(process.cwd(), v.file)}:${v.line} - ${v.type}`);
    console.log(`     "${v.snippet}"`);
  });
  if (totalViolations.length > 15) {
    console.log(`  ... and ${totalViolations.length - 15} more.`);
  }
} else {
  console.log('✅ Zero raw hex/rgb values found in scanned components!');
}
