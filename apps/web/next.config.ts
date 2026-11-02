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
}

export default nextConfig

