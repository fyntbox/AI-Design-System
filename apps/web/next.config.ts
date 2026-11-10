import type { NextConfig } from 'next'
import path from 'node:path'

const nextConfig: NextConfig = {
  // Use React strict mode for catching issues early
  reactStrictMode: true,

  // Ensure monorepo root is used for dependency tracing
  outputFileTracingRoot: path.resolve(__dirname, '../../'),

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
    '@dso/schemas',
    '@dso/types',
    '@dso/design-system-core',
    '@dso/token-engine',
    '@dso/component-engine',
    '@dso/documentation-engine',
    '@dso/generation-engine',
    '@dso/figma-integration',
    '@dso/mcp-core',
    '@dso/security',
    '@dso/ai-guardrails',
    '@dso/ai-agents',
    '@dso/ai-orchestrator',
  ],

  // Enable typed routes for type-safe navigation
  typedRoutes: true,

  // Externalize packages from server bundling to prevent broken vendor chunks
  serverExternalPackages: [
    '@prisma/client',
    'prisma',
    'zod',
  ],

  // Production Security Headers (PRD §20 & Phase 11)
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, POST, PUT, DELETE, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization, X-Requested-With' },
        ],
      },
      {
        source: '/((?!_next/static|_next/image|favicon.ico).*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
    ]
  },

  // Fix for Node 24 WasmHash on Windows and prevention of vendor-chunks resolution errors in dev workers
  webpack: (config, { isServer, dev }) => {
    config.output = config.output || {}
    config.output.hashFunction = 'sha256'

    config.resolve = config.resolve || {}
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@ds-os/design-core': path.resolve(__dirname, '../../packages/design-core/src'),
      '@ds-os/design-tokens': path.resolve(__dirname, '../../packages/design-tokens/src'),
      '@ds-os/design-validators': path.resolve(__dirname, '../../packages/design-validators/src'),
      '@ds-os/ui': path.resolve(__dirname, '../../packages/ui/src'),
      '@ds-os/shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@ds-os/code-generator': path.resolve(__dirname, '../../packages/code-generator/src'),
      '@ds-os/figma-adapter': path.resolve(__dirname, '../../packages/figma-adapter/src'),
      '@ds-os/mcp-contracts': path.resolve(__dirname, '../../packages/mcp-contracts/src'),
      '@ds-os/ai-engine': path.resolve(__dirname, '../../packages/ai-engine/src'),
      '@ds-os/ai-model-router': path.resolve(__dirname, '../../packages/ai-model-router/src'),
      '@ds-os/ai-prompts': path.resolve(__dirname, '../../packages/ai-prompts/src'),
      '@dso/schemas': path.resolve(__dirname, '../../packages/schemas/src'),
      '@dso/types': path.resolve(__dirname, '../../packages/types/src'),
      '@dso/design-system-core': path.resolve(__dirname, '../../packages/design-system-core/src'),
      '@dso/token-engine': path.resolve(__dirname, '../../packages/token-engine/src'),
      '@dso/component-engine': path.resolve(__dirname, '../../packages/component-engine/src'),
      '@dso/documentation-engine': path.resolve(__dirname, '../../packages/documentation-engine/src'),
      '@dso/generation-engine': path.resolve(__dirname, '../../packages/generation-engine/src'),
      '@dso/figma-integration': path.resolve(__dirname, '../../packages/figma-integration/src'),
      '@dso/mcp-core': path.resolve(__dirname, '../../packages/mcp-core/src'),
      '@dso/security': path.resolve(__dirname, '../../packages/security/src'),
      '@dso/ai-guardrails': path.resolve(__dirname, '../../packages/ai-guardrails/src'),
      '@dso/ai-agents': path.resolve(__dirname, '../../packages/ai-agents/src'),
      '@dso/ai-orchestrator': path.resolve(__dirname, '../../packages/ai-orchestrator/src'),
    }

    if (isServer && dev) {
      config.optimization = config.optimization || {}
      config.optimization.splitChunks = false
    }

    return config
  },
}

export default nextConfig
