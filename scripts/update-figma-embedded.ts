import fs from 'node:fs';
import path from 'node:path';
import { generateComponentFrames } from '../packages/figma-adapter/src/component-frame-generator';
import { CANONICAL_COMPONENTS } from '@ds-os/design-core';

// Generate frames for canonical components
const dummySpec = {
  name: 'Canonical System',
  version: '1.0.0',
  description: '',
  framework: 'react',
  platform: 'web',
  mode: ['light', 'dark'],
  themes: {
    light: {
      action: { primary: '#635bff', primaryForeground: '#ffffff' },
      surface: { secondary: '#f4f4f5' },
      border: { default: '#e4e4e7' },
      text: { primary: '#18181b', secondary: '#71717a' },
      status: { success: '#10b981', warning: '#f59e0b', danger: '#ef4444' }
    }
  },
  foundations: {
    typography: {
      fontFamilies: { primary: 'Inter, ui-sans-serif, system-ui, sans-serif' }
    }
  },
  components: CANONICAL_COMPONENTS
} as any;

const componentSets = generateComponentFrames(dummySpec, CANONICAL_COMPONENTS);
console.log(`Generated ${componentSets.length} component sets:`);
for (const s of componentSets) {
  console.log(` - ${s.name}: ${s.variants.length} variants`);
}

const serializedSets = JSON.stringify(componentSets);

const targetFiles = [
  path.resolve(__dirname, '../apps/figma-plugin/index.html'),
  path.resolve(__dirname, '../figma-plugin/index.html'),
];

for (const filePath of targetFiles) {
  if (!fs.existsSync(filePath)) continue;
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Replace const EMBEDDED_COMPONENTS = [...];
  const regex = /const EMBEDDED_COMPONENTS = \[[\s\S]*?\];/;
  if (regex.test(content)) {
    content = content.replace(regex, `const EMBEDDED_COMPONENTS = ${serializedSets};`);
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`Updated ${filePath}`);
  } else {
    console.warn(`Could not find EMBEDDED_COMPONENTS in ${filePath}`);
  }
}

