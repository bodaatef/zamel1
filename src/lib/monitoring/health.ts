/**
 * 🏥 Health Check & Monitoring System
 * نظام الفحص الصحي والمراقبة للإنتاج
 */

import { healthCheck as redisHealthCheck, isRedisConnected } from '@/lib/redis'
import { db } from '@/lib/db'

// ==================== TYPES ====================

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy'
  timestamp: string
  uptime: number
  version: string
  environment: string
  services: ServiceHealth[]
}

interface ServiceHealth {
  name: string
  status: 'up' | 'down' | 'degraded' | 'unknown'
  latency?: number
  message?: string
  details?: Record<string, any>
}

interface MetricsData {
  timestamp: string
  system: SystemMetrics
  application: ApplicationMetrics
  database: DatabaseMetrics
  errors: ErrorMetrics
}

interface SystemMetrics {
  cpu: CpuUsage
  memory: MemoryUsage
  process: ProcessInfo
}

interface CpuUsage {
  usagePercent: number
  loadAverage: number[]
}

interface MemoryUsage {
  totalMB: number
  usedMB: number
  freeMB: number
  usagePercent: number
  heapUsed: number
  heapTotal: number
  rss: number
}

interface ProcessInfo {
  pid: number
  uptime: number
  memoryUsage: NodeJS.MemoryUsage
}

interface ApplicationMetrics {
  activeConnections: number
  requestsPerSecond: number
  averageResponseTime: number
  errorRate: number
  totalRequests: number
  totalErrors: number
}

interface DatabaseMetrics {
  connectionPool: {
    active: number
    idle: number
    total: number
    waiting: number
  }
  queryCount: number
  slowQueries: number
  lastQueryTime?: number
}

interface ErrorMetrics {
  count: number
  byType: Record<string, number>
  recentErrors: Array<{
    message: string
    stack?: string
    timestamp: string
    count: number
  }>
}

// ==================== ERROR TRACKING ====================

class ErrorTracker {
  private errors: Map<string, { count: number; lastError: Error; lastTimestamp: Date }> = new Map()
  private maxTrackedErrors = 1000
  private recentErrors: Array<{ message: string; stack?: string; timestamp: Date; count: number }> = []
  private maxRecentErrors = 50

  track(error: Error): void {
    const key = error.message.substring(0, 100)
    
    // Update error count
    const existing = this.errors.get(key)
    if (existing) {
      existing.count++
      existing.lastError = error
      existing.lastTimestamp = new Date()
    } else if (this.errors.size < this.maxTrackedErrors) {
      this.errors.set(key, { count: 1, lastError: error, lastTimestamp: new Date() })
    }

    // Add to recent errors
    this.recentErrors.unshift({
      message: error.message,
      stack: error.stack?.substring(0, 500),
      timestamp: new Date(),
      count: existing ? existing.count + 1 : 1
    })

    // Trim recent errors
    if (this.recentErrors.length > this.maxRecentErrors) {
      this.recentErrors = this.recentErrors.slice(0, this.maxRecentErrors)
    }
  }

  getMetrics(): ErrorMetrics {
    const byType: Record<string, number> = {}
    
    for (const [key, value] of this.errors.entries()) {
      byType[key] = value.count
    }

    return {
      count: Array.from(this.errors.values()).reduce((sum, e) => sum + e.count, 0),
      byType,
      recentErrors: this.recentErrors.map(e => ({
        ...e,
        timestamp: e.timestamp.toISOString()
      }))
    }
  }

  clear(): void {
    this.errors.clear()
    this.recentErrors = []
  }
}

export const errorTracker = new ErrorTracker()

// ==================== REQUEST TRACKING ====================

class RequestTracker {
  private requests: Array<{ 
    timestamp: Date; 
    duration: number; 
    path: string; 
    method: string;
    status: number;
  }> = []
  private windowMs: number = 60000 // 1 minute window
  private maxRequests = 10000

  track(path: string, method: string, status: number, duration: number): void {
    this.requests.push({
      timestamp: new Date(),
      duration,
      path,
      method,
      status
    })

    // Trim old requests (sliding window)
    const cutoff = new Date(Date.now() - this.windowMs)
    while (this.requests.length > 0 && this.requests[0].timestamp < cutoff) {
      this.requests.shift()
    }

    // Prevent unbounded growth
    if (this.requests.length > this.maxRequests) {
      this.requests = this.requests.slice(-this.maxRequests)
    }
  }

  getMetrics(): ApplicationMetrics {
    const now = Date.now()
    const windowStart = now - this.windowMs
    
    const recentRequests = this.requests.filter(r => r.timestamp.getTime() >= windowStart)
    
    const successfulRequests = recentRequests.filter(r => r.status < 400)
    const errorRequests = recentRequests.filter(r => r.status >= 400)
    
    const totalDuration = successfulRequests.reduce((sum, r) => sum + r.duration, 0)
    const avgResponseTime = successfulRequests.length > 0 ? totalDuration / successfulRequests.length : 0
    
    return {
      activeConnections: 0, // Would come from WebSocket server
      requestsPerSecond: recentRequests.length / (this.windowMs / 1000),
      averageResponseTime: Math.round(avgResponseTime * 100) / 100,
      errorRate: recentRequests.length > 0 ? (errorRequests.length / recentRequests.length) * 100 : 0,
      totalRequests: recentRequests.length,
      totalErrors: errorRequests.length
    }
  }
}

export const requestTracker = new RequestTracker()

// ==================== HEALTH CHECKS ====================

/**
 * Main health check endpoint data
 */
export async function getHealthStatus(): Promise<HealthStatus> {
  const startTime = Date.now()
  
  const services: ServiceHealth[] = [
    await checkDatabaseHealth(),
    await checkRedisHealth(),
    checkSystemHealth(),
    checkMemoryHealth()
  ]

  const allUp = every(services, s => s.status === 'up')
  const someDown = some(services, s => s.status === 'down')

  let overallStatus: HealthStatus['status']
  if (allUp) {
    overallStatus = 'healthy'
  } else if (someDown) {
    overallStatus = 'unhealthy'
  } else {
    overallStatus = 'degraded'
  }

  return {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    uptime: process.uptime() * 1000,
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    services
  }
}

/**
 * Liveness probe - Is the app running?
 */
export async function livenessCheck(): Promise<{ status: string; timestamp: string }> {
  return {
    status: 'alive',
    timestamp: new Date().toISOString()
  }
}

/**
 * Readiness probe - Is the app ready to serve traffic?
 */
export async function readinessCheck(): Promise<{
  status: 'ready' | 'not_ready'
  checks: ServiceHealth[]
  timestamp: string
}> {
  const checks = [
    await checkDatabaseHealth(),
    await checkRedisHealth()
  ]

  const ready = every(checks, c => c.status !== 'down')

  return {
    status: ready ? 'ready' : 'not_ready',
    checks,
    timestamp: new Date().toISOString()
  }
}

// ==================== SERVICE CHECKERS ====================

async function checkDatabaseHealth(): Promise<ServiceHealth> {
  const start = Date.now()
  
  try {
    // Simple query to test connection
    await db.$queryRaw`SELECT 1`
    
    const latency = Date.now() - start
    
    return {
      name: 'database',
      status: latency < 100 ? 'up' : 'degraded',
      latency,
      message: `Database responding normally (${latency}ms)`
    }
  } catch (error) {
    return {
      name: 'database',
      status: 'down',
      latency: Date.now() - start,
      message: error instanceof Error ? error.message : 'Database connection failed'
    }
  }
}

async function checkRedisHealth(): Promise<ServiceHealth> {
  const start = Date.now()
  
  try {
    const connected = await isRedisConnected()
    
    if (!connected) {
      return {
        name: 'redis',
        status: 'degraded',
        latency: Date.now() - start,
        message: 'Redis not configured or not connected (using fallback)'
      }
    }
    
    const redisResult = await redisHealthCheck()
    
    return {
      name: 'redis',
      status: redisResult.status === 'healthy' ? 'up' : 'degraded',
      latency: redisResult.latency,
      details: {
        memoryUsage: redisResult.memoryUsage,
        connectedClients: redisResult.connectedClients
      },
      message: `Redis OK (${redisResult.latency}ms)`
    }
  } catch (error) {
    return {
      name: 'redis',
      status: 'unknown',
      latency: Date.now() - start,
      message: 'Redis check failed - may not be configured'
    }
  }
}

function checkSystemHealth(): ServiceHealth {
  try {
    const loadAvg = os.loadavg()
    const cpuUsage = Math.min(100, loadAvg[0] * 25) // Rough estimate
    
    return {
      name: 'system',
      status: cpuUsage < 80 ? 'up' : cpuUsage < 95 ? 'degraded' : 'down',
      message: `Load average: ${loadAvg[0].toFixed(2)}, ${loadAvg[1].toFixed(2)}, ${loadAvg[2].toFixed(2)}`,
      details: {
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        cpuUsage: Math.round(cpuUsage * 100) / 100,
        loadAverage: loadAvg.map(l => Math.round(l * 100) / 100)
      }
    }
  } catch (error) {
    return {
      name: 'system',
      status: 'unknown',
      message: 'Unable to gather system metrics'
    }
  }
}

function checkMemoryHealth(): ServiceHealth {
  try {
    const memUsage = process.memoryUsage()
    const systemMemory = getSystemMemory()
    
    const heapUsagePercent = (memUsage.heapUsed / memUsage.heapTotal) * 100
    const systemUsagePercent = systemMemory ? (systemMemory.used / systemMemory.total) * 100 : heapUsagePercent
    
    const status = heapUsagePercent < 70 ? 'up' : heapUsagePercent < 90 ? 'degraded' : 'down'
    
    return {
      name: 'memory',
      status,
      message: `Heap: ${Math.round(heapUsagePercent)}%, RSS: ${Math.round(memUsage.rss / 1024 / 1024)}MB`,
      details: {
        heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
        heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
        rss: Math.round(memUsage.rss / 1024 / 1024),
        external: Math.round(memUsage.external / 1024 / 1024),
        arrayBuffers: Math.round(memUsage.arrayBuffers / 1024 / 1024),
        system: systemMemory ? {
          total: Math.round(systemMemory.total / 1024 / 1024),
          used: Math.round(systemMemory.used / 1024 / 1024),
          free: Math.round(systemMemory.free / 1024 / 1024),
          percent: Math.round(systemUsagePercent)
        } : undefined
      }
    }
  } catch (error) {
    return {
      name: 'memory',
      status: 'unknown',
      message: 'Unable to gather memory metrics'
    }
  }
}

// ==================== COMPREHENSIVE METRICS ====================

export async function getFullMetrics(): Promise<MetricsData> {
  return {
    timestamp: new Date().toISOString(),
    system: await getSystemMetrics(),
    application: requestTracker.getMetrics(),
    database: await getDatabaseMetrics(),
    errors: errorTracker.getMetrics()
  }
}

async function getSystemMetrics(): Promise<SystemMetrics> {
  const memUsage = process.memoryUsage()
  
  return {
    cpu: {
      usagePercent: 0, // Would need OS-specific implementation
      loadAverage: os.loadavg().map(l => Math.round(l * 100) / 100)
    },
    memory: {
      totalMB: 0, // Would need OS-specific implementation
      usedMB: 0,
      freeMB: 0,
      usagePercent: Math.round((memUsage.heapUsed / memUsage.heapTotal) * 10000) / 100,
      heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
      heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
      rss: Math.round(memUsage.rss / 1024 / 1024)
    },
    process: {
      pid: process.pid,
      uptime: process.uptime(),
      memoryUsage: memUsage
    }
  }
}

async function getDatabaseMetrics(): Promise<DatabaseMetrics> {
  // This would be more detailed with a real DB client that exposes pool info
  return {
    connectionPool: {
      active: 1,
      idle: 4,
      total: 5,
      waiting: 0
    },
    queryCount: 0, // Would need query interceptor
    slowQueries: 0,
    lastQueryTime: undefined
  }
}

// ==================== UTILITIES ====================

function every<T>(items: T[], predicate: (item: T) => boolean): boolean {
  return items.every(predicate)
}

function some<T>(items: T[], predicate: (item: T) => boolean): boolean {
  return items.some(predicate)
}

function getSystemMemory(): { total: number; used: number; free: number } | null {
  // This works on Linux/Mac but not Windows
  try {
    // @ts-ignore - Node.js may have this
    if (process.memoryUsage && typeof process.memoryUsage === 'function') {
      // Try to read from /proc/meminfo on Linux
      const fs = require('fs')
      if (fs.existsSync('/proc/meminfo')) {
        const memInfo = fs.readFileSync('/proc/meminfo', 'utf8')
        const memTotal = parseInt(memInfo.match(/MemTotal:\s+(\d+)/)?.[1] || '0') * 1024
        const memAvailable = parseInt(memInfo.match(/MemAvailable:\s+(\d+)/)?.[1] || '0') * 1024
        
        if (memTotal > 0) {
          return {
            total: memTotal,
            used: memTotal - memAvailable,
            free: memAvailable
          }
        }
      }
    }
  } catch {
    // Ignore
  }
  return null
}

const os = require('os')

// ==================== EXPORTS ====================

export default {
  getHealthStatus,
  livenessCheck,
  readinessCheck,
  getFullMetrics,
  errorTracker,
  requestTracker
}
