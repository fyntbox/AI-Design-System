import fs from 'node:fs';
import path from 'node:path';
import { CANONICAL_COMPONENTS } from '@ds-os/design-core';

console.log(`Syncing all .data files with CANONICAL_COMPONENTS (${CANONICAL_COMPONENTS.length})...`);

const componentsDir = path.resolve('.data/components');
if (fs.existsSync(componentsDir)) {
  for (const f of fs.readdirSync(componentsDir)) {
    if (!f.endsWith('.json')) continue;
    const p = path.join(componentsDir, f);
    try {
      const list = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (Array.isArray(list)) {
        for (const c of CANONICAL_COMPONENTS) {
          const idx = list.findIndex(existing => existing.name.toLowerCase() === c.name.toLowerCase());
          if (idx === -1) {
            list.push(JSON.parse(JSON.stringify(c)));
          } else {
            list[idx].variants = [...c.variants];
            list[idx].category = c.category;
            if (c.codeOutput) list[idx].codeOutput = c.codeOutput;
            if (c.lifecycle) list[idx].lifecycle = c.lifecycle;
          }
        }
        fs.writeFileSync(p, JSON.stringify(list, null, 2), 'utf8');
        console.log(`Updated component file: ${f}, total: ${list.length}`);
      }
    } catch (e) {
      console.error('Error on', f, e);
    }
  }
}

const specsDir = path.resolve('.data/specs');
if (fs.existsSync(specsDir)) {
  for (const f of fs.readdirSync(specsDir)) {
    if (!f.endsWith('.json')) continue;
    const p = path.join(specsDir, f);
    try {
      const spec = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (spec && Array.isArray(spec.components)) {
        for (const c of CANONICAL_COMPONENTS) {
          const idx = spec.components.findIndex((existing: any) => existing.name.toLowerCase() === c.name.toLowerCase());
          if (idx === -1) {
            spec.components.push(JSON.parse(JSON.stringify(c)));
          } else {
            spec.components[idx].variants = [...c.variants];
            spec.components[idx].category = c.category;
            if (c.codeOutput) spec.components[idx].codeOutput = c.codeOutput;
            if (c.lifecycle) spec.components[idx].lifecycle = c.lifecycle;
          }
        }
        fs.writeFileSync(p, JSON.stringify(spec, null, 2), 'utf8');
        console.log(`Updated spec file: ${f}, total comps: ${spec.components.length}`);
      }
    } catch (e) {
      console.error('Error on', f, e);
    }
  }
}

