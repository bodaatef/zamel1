/**
 * Health Check Endpoint - Production Ready
 * نقطة فحص الصحة - جاهزة للإنتاج
 */

import { NextResponse } from 'next/server'
import { checkDatabaseHealth } from '@/lib/db'

export async function GET(request: Request) {
  const startTime = Date.now()

  // Run checks - each one is wrapped so one failure doesn't break everything
  const dbHealth = await checkDatabaseHealth().catch(() => ({
    status: 'unhealthy' as const,
    latency: 0,
  }))

  const memoryCheck = (() => {
    const used = process.memoryUsage().heapUsed / 1024 / 1024
    const total = process.memoryUsage().heapTotal / 1024 / 1024
    const percent = (used / total) * 100
    return {
      status: percent > 90 ? 'fail' as const : percent > 75 ? 'warn' as const : 'pass' as const,
      usedMB: Math.round(used),
      totalMB: Math.round(total),
      percent: Math.round(percent * 100) / 100,
    }
  })()

  // Try Redis check - optional
  let redisStatus = { status: 'warn' as const, latency: 0, details: 'Not configured' }
  try {
    const { isRedisConnected, healthCheck } = await import('@/lib/redis')
    const connected = await isRedisConnected()
    if (connected) {
      redisStatus = await healthCheck()
    }
  } catch {
    redisStatus = { status: 'warn', latency: 0, details: 'Redis not available' }
  }

  // Try queue stats - optional
  let queueStats: Record<string, any> | null = null
  try {
    const { getAllQueueStats } = await import('@/lib/queue')
    queueStats = getAllQueueStats()
  } catch {}

  const checks = {
    database: {
      status: dbHealth.status === 'healthy' ? 'pass' : dbHealth.status === 'degraded' ? 'warn' : 'fail',
      latency: dbHealth.latency,
    },
    redis: redisStatus,
    memory: {
      status: memoryCheck.status,
      details: `${memoryCheck.usedMB}MB / ${memoryCheck.totalMB}MB (${memoryCheck.percent}%)`,
    },
    system: {
      status: 'pass' as const,
      details: `Uptime: ${Math.floor(process.uptime() / 3600)}h ${Math.floor((process.uptime() % 3600) / 60)}m`,
    },
  }

  const statuses = Object.values(checks).map(c => c.status)
  let overallStatus = 'healthy'
  if (statuses.includes('fail')) overallStatus = 'unhealthy'
  else if (statuses.includes('warn')) overallStatus = 'degraded'

  const responseTime = Date.now() - startTime

  return NextResponse.json(
    {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      version: process.env.npm_package_version || '0.2.0',
      environment: process.env.NODE_ENV || 'development',
      checks,
      ...(queueStats && { queues: queueStats }),
    },
    {
      status: overallStatus === 'unhealthy' ? 503 : 200,
      headers: {
        'x-response-time': `${responseTime}ms`,
        'cache-control': 'no-cache, no-store, must-revalidate',
      },
    }
  )
}
