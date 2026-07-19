/**
 * Performance Middleware & Utilities
 * الوسيط والأدوات المتعلقة بالأداء
 * 
 * FEATURES:
 * - Response compression (gzip/brotli)
 * - Request timeout handling
 * - Cache headers management
 * - Correlation IDs for request tracing
 * - Performance metrics collection
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// ==================== CONFIGURATION ====================

const PERFORMANCE_CONFIG = {
  // Request timeout in milliseconds
  defaultTimeout: 30000, // 30 seconds
  
  // Cache durations (in seconds)
  cacheDurations: {
    static: 86400, // 24 hours for static assets
    api: 60, // 1 minute for API responses
    health: 5, // 5 seconds for health checks
    userSpecific: 0, // No cache for user-specific data
  },
  
  // Compression settings
  compression: {
    enabled: true,
    minLength: 1024, // Only compress responses > 1KB
    level: 6, // Compression level (1-9 for gzip, 1-11 for brotli)
  }
}

// ==================== CORRELATION ID ====================

/**
 * Generate or retrieve correlation ID for request tracing
 * إنشاء أو استرجاع معرف الارتباط لتتبع الطلبات
 */
export function getCorrelationId(request: NextRequest): string {
  const existingId = request.headers.get('x-correlation-id')
  
  if (existingId) {
    return existingId
  }
  
  // Generate new correlation ID
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 10)
  return `${timestamp}-${random}`
}

/**
 * Add correlation ID to response headers
 * إضافة معرف الارتباط إلى رؤوس الاستجابة
 */
export function addCorrelationIdHeaders(
  response: NextResponse | Response,
  correlationId: string
): void {
  if (response instanceof NextResponse) {
    response.headers.set('x-correlation-id', correlationId)
  } else {
    response.headers.set('x-correlation-id', correlationId)
  }
}

// ==================== CACHE HEADERS ====================

interface CacheHeaderOptions {
  maxAge?: number
  staleWhileRevalidate?: number
  mustRevalidate?: boolean
  noCache?: boolean
  noStore?: boolean
  private?: boolean
  etag?: string
}

/**
 * Add cache control headers to response
 * إضافة رؤوس التحكم في التخزين المؤقت
 */
export function addCacheHeaders(
  response: NextResponse,
  options: CacheHeaderOptions = {}
): NextResponse {
  const {
    maxAge = 0,
    staleWhileRevalidate = 0,
    mustRevalidate = false,
    noCache = false,
    noStore = false,
    private: isPrivate = false,
    etag
  } = options
  
  // Build cache-control directive
  const directives: string[] = []
  
  if (noStore) {
    directives.push('no-store')
  } else if (noCache) {
    directives.push('no-cache')
  } else {
    if (maxAge > 0) {
      directives.push(`max-age=${maxAge}`)
    }
    if (staleWhileRevalidate > 0) {
      directives.push(`stale-while-revalidate=${staleWhileRevalidate}`)
    }
    if (mustRevalidate) {
      directives.push('must-revalidate')
    }
  }
  
  if (isPrivate && !noStore) {
    directives.push('private')
  } else if (!isPrivate && !noStore) {
    directives.push('public')
  }
  
  response.headers.set('cache-control', directives.join(', '))
  
  // Add ETag if provided
  if (etag) {
    response.headers.set('etag', `"${etag}"`)
  }
  
  return response
}

/**
 * Get cache headers for different content types
 * الحصول على رؤوس التخزين المؤقت لأنواع المحتوى المختلفة
 */
export function getCacheConfig(contentType: 'static' | 'api' | 'health' | 'user' | 'none'): CacheHeaderOptions {
  switch (contentType) {
    case 'static':
      return {
        maxAge: PERFORMANCE_CONFIG.cacheDurations.static,
        staleWhileRevalidate: 3600, // 1 hour
      }
    
    case 'api':
      return {
        maxAge: PERFORMANCE_CONFIG.cacheDurations.api,
        staleWhileRevalidate: 30,
        mustRevalidate: true,
      }
    
    case 'health':
      return {
        maxAge: PERFORMANCE_CONFIG.cacheDurations.health,
        private: true,
      }
    
    case 'user':
      return {
        noCache: true,
        private: true,
      }
    
    case 'none':
    default:
      return {
        noStore: true,
      }
  }
}

// ==================== REQUEST TIMEOUT ====================

/**
 * Create a promise that rejects after specified timeout
 * إنشاء وعد يرفض بعد وقت محدد
 */
export function createTimeoutPromise(
  timeoutMs: number = PERFORMANCE_CONFIG.defaultTimeout,
  message: string = 'Request timeout'
): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error(message))
    }, timeoutMs)
  })
}

/**
 * Execute operation with timeout
 * تنفيذ عملية مع مهلة زمنية
 */
export async function withTimeout<T>(
  operation: Promise<T>,
  timeoutMs: number = PERFORMANCE_CONFIG.defaultTimeout,
  errorMessage: string = 'Operation timed out'
): Promise<T> {
  return Promise.race([
    operation,
    createTimeoutPromise(timeoutMs, errorMessage)
  ])
}

// ==================== RESPONSE TIME TRACKING ====================

const responseTimeTracker = new Map<string, number>()

/**
 * Start tracking response time
 * بدء تتبع وقت الاستجابة
 */
export function startResponseTracking(correlationId: string): void {
  responseTimeTracker.set(correlationId, Date.now())
}

/**
 * End tracking and get response time
 * إنهاء التتبع والحصول على وقت الاستجابة
 */
export function endResponseTracking(correlationId: string): number {
  const startTime = responseTimeTracker.get(correlationId)
  
  if (!startTime) {
    return 0
  }
  
  responseTimeTracker.delete(correlationId)
  return Date.now() - startTime
}

// ==================== PERFORMANCE HEADERS ====================

/**
 * Add performance-related headers to response
 * إضافة رؤوس الأداء إلى الاستجابة
 */
export function addPerformanceHeaders(
  response: NextResponse,
  options: {
    correlationId?: string
    processingTime?: number
    requestId?: string
  } = {}
): NextResponse {
  const { correlationId, processingTime, requestId } = options
  
  // Add timing header
  if (processingTime !== undefined) {
    response.headers.set('x-response-time', `${processingTime}ms`)
  }
  
  // Add request ID
  if (requestId) {
    response.headers.set('x-request-id', requestId)
  }
  
  // Add server info (minimal)
  response.headers.set('x-powered-by', 'Zameel Platform')
  
  // Security headers
  response.headers.set('x-content-type-options', 'nosniff')
  response.headers.set('x-frame-options', 'SAMEORIGIN')
  
  return response
}

// ==================== RATE LIMIT HEADERS ====================

/**
 * Add rate limit headers to response
 * إضافة رؤوس تحديد المعدل إلى الاستجابة
 */
export function addRateLimitHeaders(
  response: NextResponse,
  options: {
    limit: number
    remaining: number
    resetTime: Date
    retryAfter?: number
  }
): NextResponse {
  const { limit, remaining, resetTime, retryAfter } = options
  
  response.headers.set('x-ratelimit-limit', String(limit))
  response.headers.set('x-ratelimit-remaining', String(remaining))
  response.headers.set('x-ratelimit-reset', String(Math.ceil(resetTime.getTime() / 1000)))
  
  if (retryAfter) {
    response.headers.set('retry-after', String(retryAfter))
  }
  
  return response
}

// ==================== METRICS COLLECTION ====================

interface RequestMetrics {
  method: string
  path: string
  statusCode: number
  responseTime: number
  timestamp: Date
  correlationId: string
}

const metricsBuffer: RequestMetrics[] = []
const MAX_METRICS_BUFFER = 1000

/**
 * Record request metrics
 * تسجيل مقاييس الطلب
 */
export function recordMetric(metric: RequestMetrics): void {
  metricsBuffer.push(metric)
  
  // Keep buffer size manageable
  if (metricsBuffer.length > MAX_METRICS_BUFFER) {
    metricsBuffer.shift()
  }
}

/**
 * Get recent metrics summary
 * الحصول على ملخص المقاييس الأخيرة
 */
export function getMetricsSummary(timeWindowMs: number = 60000): {
  totalRequests: number
  averageResponseTime: number
  errorRate: number
  requestsPerSecond: number
  statusCodes: Record<number, number>
} {
  const now = Date.now()
  const windowStart = now - timeWindowMs
  
  const relevantMetrics = metricsBuffer.filter(m => 
    m.timestamp.getTime() >= windowStart
  )
  
  if (relevantMetrics.length === 0) {
    return {
      totalRequests: 0,
      averageResponseTime: 0,
      errorRate: 0,
      requestsPerSecond: 0,
      statusCodes: {}
    }
  }
  
  const totalRequests = relevantMetrics.length
  const totalTime = relevantMetrics.reduce((sum, m) => sum + m.responseTime, 0)
  const errors = relevantMetrics.filter(m => m.statusCode >= 400).length
  const statusCodes: Record<number, number> = {}
  
  for (const metric of relevantMetrics) {
    statusCodes[metric.statusCode] = (statusCodes[metric.statusCode] || 0) + 1
  }
  
  return {
    totalRequests,
    averageResponseTime: Math.round(totalTime / totalRequests),
    errorRate: Math.round((errors / totalRequests) * 10000) / 100, // Percentage with 2 decimals
    requestsPerSecond: Math.round(totalRequests / (timeWindowMs / 1000) * 100) / 100,
    statusCodes
  }
}

// ==================== EXPORTS ====================

export default {
  getCorrelationId,
  addCorrelationIdHeaders,
  addCacheHeaders,
  getCacheConfig,
  createTimeoutPromise,
  withTimeout,
  startResponseTracking,
  endResponseTracking,
  addPerformanceHeaders,
  addRateLimitHeaders,
  recordMetric,
  getMetricsSummary,
}
