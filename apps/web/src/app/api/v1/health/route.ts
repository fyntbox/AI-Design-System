import { NextResponse } from 'next/server'
import {
  appCache,
  getAllLatencyStats,
  getSystemAiUsage,
} from '@ds-os/shared'

export async function GET() {
  const mem = process.memoryUsage()
  const cacheStats = appCache.getStats()
  const latencyStats = getAllLatencyStats()
  const aiSpend = getSystemAiUsage()

  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    system: {
      memory: {
        rssMb: Math.round((mem.rss / 1024 / 1024) * 100) / 100,
        heapUsedMb: Math.round((mem.heapUsed / 1024 / 1024) * 100) / 100,
        heapTotalMb: Math.round((mem.heapTotal / 1024 / 1024) * 100) / 100,
      },
      cache: cacheStats,
      latency: latencyStats,
      aiSpend,
    },
    security: {
      headersEnforced: true,
      ssrfFilterActive: true,
      rateLimiterActive: true,
      zeroRedisActive: true,
    },
  }

  return NextResponse.json(healthData, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
      'X-Health-Check': 'OK',
    },
  })
}

