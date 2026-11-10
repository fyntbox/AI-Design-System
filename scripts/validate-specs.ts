import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true });

const schemaPath = path.resolve(process.cwd(), 'spec/schema.json');
const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
const validate = ajv.compile(schema);

const specDir = path.resolve(process.cwd(), 'spec/components');
if (!fs.existsSync(specDir)) {
  console.error(`Spec directory not found at: ${specDir}`);
  process.exit(1);
}

const specFiles = fs.readdirSync(specDir).filter((file) => file.endsWith('.json'));

console.log(`📋 Validating ${specFiles.length} component specification(s) against schema...\n`);

let hasError = false;

for (const file of specFiles) {
  const filePath = path.join(specDir, file);
  try {
    const spec = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const valid = validate(spec);

    if (valid) {
      console.log(`✅ ${file} matches spec schema (v${spec.version})`);
    } else {
      hasError = true;
      console.error(`❌ ${file} has schema validation errors:`);
      validate.errors?.forEach((err) => {
        console.error(`   - ${err.instancePath || '/'}: ${err.message}`);
      });
    }
  } catch (err) {
    hasError = true;
    console.error(`❌ ${file} could not be parsed:`, err);
  }
}

console.log('');

if (hasError) {
  console.error('🚨 Spec schema validation failed!');
  process.exit(1);
} else {
  console.log('🎉 All component specifications passed schema validation!\n');
}

