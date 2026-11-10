import fs from 'node:fs'
import path from 'node:path'

const srcDir = path.resolve('apps/figma-plugin/dist')
const destDir = path.resolve('apps/web/public/figma-plugin')

fs.mkdirSync(destDir, { recursive: true })
if (fs.existsSync(srcDir)) {
  fs.cpSync(srcDir, destDir, { recursive: true })
}
if (fs.existsSync('apps/figma-plugin/manifest.json')) {
  fs.copyFileSync('apps/figma-plugin/manifest.json', path.join(destDir, 'manifest.json'))
}
console.log('✅ Synchronized Figma plugin static assets into apps/web/public/figma-plugin')
