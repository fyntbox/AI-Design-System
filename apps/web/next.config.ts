import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Use React strict mode for catching issues early
  reactStrictMode: true,

  // Transpile workspace packages so Next.js can handle their TypeScript source
  transpilePackages: [
    '@ds-os/ui',
    '@ds-os/shared',
    '@ds-os/design-core',
    '@ds-os/design-tokens',
    '@ds-os/design-validators',
    '@ds-os/ai-model-router',
    '@ds-os/ai-prompts',
    '@ds-os/ai-engine',
    '@ds-os/code-generator',
    '@ds-os/figma-adapter',
    '@ds-os/mcp-contracts',
    '@ds-os/database',
  ],

  // Enable typed routes for type-safe navigation
  typedRoutes: true,

  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ]
  },

  // Fix for Node 24 WasmHash on Windows
  webpack: (config) => {
    config.output = config.output || {}
    config.output.hashFunction = 'sha256'
    return config
  },
}

export default nextConfig

