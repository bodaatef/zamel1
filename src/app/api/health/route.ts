/**
 * Health Check Endpoint - Production Ready
 * نقطة فحص الصحة - جاهزة للإنتاج
 * 
 * CHECKS:
 * - Database connectivity & latency
 * - Redis connectivity (if configured)
 * - Memory usage
 * - System uptime
 * - Queue status
 * - Circuit breaker status
 */

import { NextResponse } from 'next/server'
import { checkDatabaseHealth } from '@/lib/db'
import { healthCheck as redisHealthCheck, isRedisConnected } from '@/lib/redis'
import { getAllQueueStats } from '@/lib/queue'
import { getAllCircuitBreakersStatus } from '@/lib/circuit-breaker'

// ==================== TYPES ====================

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy'
  timestamp: string
  uptime: number
  version: string
  environment: string
  checks: {
    database: CheckResult
    redis: CheckResult
    memory: CheckResult
    system: CheckResult
  }
  metrics?: {
    queues?: Record<string, any>
    circuits?: Record<string, any>
    activeConnections?: number
  }
}

interface CheckResult {
  status: 'pass' | 'fail' | 'warn'
  latency?: number
  details?: string
  error?: string
}

// ==================== MAIN HANDLER ====================

export async function GET(request: Request) {
  const startTime = Date.now()
  
  // Parse query params for detailed check
  const url = new URL(request.url)
  const detailed = url.search.get('detailed') === 'true'
  
  // Run all checks in parallel
  const [dbHealth, redisStatus, memoryCheck] = await Promise.allSettled([
    checkDatabaseHealth(),
    checkRedis(),
    checkMemory()
  ])
  
  // Build response
  const checks = {
    database: dbCheckToResult(dbHealth),
    redis: redisCheckToResult(redisStatus),
    memory: memoryCheckToResult(memoryCheck),
    system: getSystemCheck()
  }
  
  // Determine overall status
  const statuses = Object.values(checkes).map(c => c.status)
  let overallStatus: HealthStatus['status'] = 'healthy'
  
  if (statuses.includes('fail')) {
    overallStatus = 'unhealthy'
  } else if (statuses.includes('warn')) {
    overallStatus = 'degraded'
  }
  
  // Build full health object
  const health: HealthStatus = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    checks,
  }
  
  // Add detailed metrics if requested
  if (detailed) {
    health.metrics = {
      queues: getAllQueueStats(),
      circuits: getAllCircuitBreakersStatus(),
    }
    
    try {
      const { db } = await import('@/lib/db')
      // This would require pool stats access
    } catch {
      // Pool stats not available
    }
  }
  
  // Calculate total response time
  const responseTime = Date.now() - startTime
  
  const response = NextResponse.json(health, {
    status: overallStatus === 'unhealthy' ? 503 : 200,
    headers: {
      'x-response-time': `${responseTime}ms`,
      'cache-control': 'no-cache, no-store, must-revalidate',
    }
  })
  
  return response
}

// ==================== HELPER FUNCTIONS ====================

async function checkRedis(): Promise<ReturnType<typeof redisHealthCheck>> {
  try {
    const connected = await isRedisConnected()
    if (!connected) {
      return {
        status: 'warn' as const,
        latency: 0,
        details: 'Redis not connected (running in single-server mode)'
      }
    }
    return redisHealthCheck()
  } catch (error) {
    return {
      status: 'unhealthy' as const,
      latency: 0,
      error: String(error)
    }
  }
}

function checkMemory(): Promise<{
  usedMB: number
  totalMB: number
  percent: number
  status: 'pass' | 'warn' | 'fail'
}> {
  return new Promise((resolve) => {
    const used = process.memoryUsage().heapUsed / 1024 / 1024
    const total = process.memoryUsage().heapTotal / 1024 / 1024
    const percent = (used / total) * 100
    
    let status: 'pass' | 'warn' | 'fail' = 'pass'
    if (percent > 90) status = 'fail'
    else if (percent > 75) status = 'warn'
    
    resolve({
      usedMB: Math.round(used),
      totalMB: Math.round(total),
      percent: Math.round(percent * 100) / 100,
      status
    })
  })
}

function getSystemCheck(): CheckResult {
  const uptimeHours = process.uptime() / 3600
  
  return {
    status: uptimeHours > 0 ? 'pass' : 'warn',
    details: `Uptime: ${formatUptime(process.uptime())}`
  }
}

function formatUptime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  
  if (hours > 48) {
    return `${Math.floor(hours / 24)} days ${hours % 24}h`
  }
  return `${hours}h ${minutes}m`
}

function dbCheckToResult(result: PromiseSettledResult<any>): CheckResult {
  if (result.status === 'rejected') {
    return {
      status: 'fail',
      error: result.reason?.message || 'Unknown error'
    }
  }
  
  const value = result.value
  return {
    status: value.status === 'healthy' ? 'pass' : value.status === 'degraded' ? 'warn' : 'fail',
    latency: value.latency,
    details: value.poolStats 
      ? `Active: ${value.poolStats.activeConnections}, Idle: ${value.poolStats.idleConnections}`
      : undefined
  }
}

function redisCheckToResult(result: PromiseSettledResult<any>): CheckResult {
  if (result.status === 'rejected') {
    return {
      status: 'warn', // Redis is optional
      error: result.reason?.message || 'Redis unavailable'
    }
  }
  
  const value = result.value
  return {
    status: value.status === 'healthy' ? 'pass' : value.status === 'degraded' ? 'warn' : 'fail',
    latency: value.latency,
    details: value.memoryUsage ? `Memory: ${value.memoryUsage}` : undefined
  }
}

function memoryCheckToResult(result: PromiseSettledResult<any>): CheckResult {
  if (result.status === 'rejected') {
    return {
      status: 'fail',
      error: result.reason?.message || 'Memory check failed'
    }
  }
  
  const value = result.value
  return {
    status: value.status,
    details: `${value.usedMB}MB / ${value.totalMB}MB (${value.percent}%)`
  }
}
