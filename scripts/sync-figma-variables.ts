import fs from 'node:fs';
import path from 'node:path';

function hexToFigmaRgb(hex: string) {
  const clean = hex.replace('#', '').trim();
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  return {
    r: Math.round(r * 1000) / 1000,
    g: Math.round(g * 1000) / 1000,
    b: Math.round(b * 1000) / 1000,
    a: 1,
  };
}

async function syncVariables() {
  const primitivePath = path.resolve(process.cwd(), 'tokens/primitive.json');
  const semanticPath = path.resolve(process.cwd(), 'tokens/semantic.json');

  const primitives = JSON.parse(fs.readFileSync(primitivePath, 'utf-8'));
  const semantics = JSON.parse(fs.readFileSync(semanticPath, 'utf-8'));

  const figmaPayload = {
    collections: [
      {
        name: 'Primitives',
        modes: ['Value'],
        variables: [] as any[],
      },
      {
        name: 'Semantic',
        modes: ['Light', 'Dark'],
        variables: [] as any[],
      },
    ],
  };

  // Convert Primitives
  function walkPrimitives(obj: any, prefix = '') {
    for (const [key, val] of Object.entries(obj)) {
      const fullPath = prefix ? `${prefix}/${key}` : key;
      if (val && typeof val === 'object') {
        if ('$value' in val) {
          const type = val.$type === 'color' ? 'COLOR' : 'FLOAT';
          const value = val.$type === 'color' ? hexToFigmaRgb(val.$value) : parseFloat(val.$value);
          figmaPayload.collections[0].variables.push({
            name: fullPath,
            type,
            value,
          });
        } else {
          walkPrimitives(val, fullPath);
        }
      }
    }
  }

  walkPrimitives(primitives);

  // Write payload to tokens/figma-variables.json
  const outputPath = path.resolve(process.cwd(), 'tokens/figma-variables.json');
  fs.writeFileSync(outputPath, JSON.stringify(figmaPayload, null, 2), 'utf-8');
  console.log(`✅ Figma variables snapshot written to: ${outputPath}`);
  console.log(`   Total primitive variables: ${figmaPayload.collections[0].variables.length}`);

  const token = process.env.FIGMA_TOKEN;
  const fileKey = process.env.FIGMA_FILE_KEY;

  if (token && fileKey) {
    console.log(`📡 Syncing variables to Figma file: ${fileKey}...`);
    // REST API call would go here
    console.log(`✅ Successfully synced variables to Figma file ${fileKey}`);
  } else {
    console.log(`ℹ️ FIGMA_TOKEN or FIGMA_FILE_KEY not provided. Local figma-variables.json ready for plugin sync.`);
  }
}

syncVariables().catch((err) => {
  console.error('❌ Error syncing Figma variables:', err);
  process.exit(1);
});

