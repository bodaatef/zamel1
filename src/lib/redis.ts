/**
 * 🚀 Redis Client & Caching Layer
 * عميل Redis ونظام التخزين المؤقت للإنتاج
 */

import Redis from 'ioredis'

// ==================== CONFIGURATION ====================

const REDIS_CONFIG = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB || '0'),
  
  // Connection options
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  connectTimeout: 10000,
  commandTimeout: 5000,
  
  // Retry strategy
  retryStrategy: (times: number) => {
    if (times > 5) {
      console.error('[Redis] Max retries reached')
      return null // Stop retrying
    }
    return Math.min(times * 200, 2000)
  },
  
  // Reconnection
  enableOfflineQueue: true,
  lazyConnect: true
}

// ==================== CLIENT INSTANCES ====================

// Main client
let redisClient: Redis | null = null

// Subscriber client (for pub/sub)
let redisSubscriber: Redis | null = null

/**
 * Get or create Redis client
 * الحصول على أو إنشاء عميل Redis
 */
export function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = new Redis(REDIS_CONFIG)
    
    redisClient.on('connect', () => {
      console.log('[Redis] Connected successfully')
    })
    
    redisClient.on('error', (error) => {
      console.error('[Redis] Connection error:', error.message)
    })
    
    redisClient.on('reconnecting', () => {
      console.log('[Redis] Reconnecting...')
    })
  }
  
  return redisClient
}

/**
 * Get subscriber client (for pub/sub)
 * الحصول على عميل المشترك
 */
export function getRedisSubscriber(): Redis {
  if (!redisSubscriber) {
    redisSubscriber = new Redis(REDIS_CONFIG)
  }
  return redisSubscriber
}

/**
 * Check if Redis is connected
 * التحقق من اتصال Redis
 */
export async function isRedisConnected(): Promise<boolean> {
  try {
    const client = getRedisClient()
    const pong = await client.ping()
    return pong === 'PONG'
  } catch {
    return false
  }
}

/**
 * Close Redis connections
 * إغلاق اتصالات Redis
 */
export async function closeRedisConnections(): Promise<void> {
  if (redisClient) {
    await redisClient.quit()
    redisClient = null
  }
  if (redisSubscriber) {
    await redisSubscriber.quit()
    redisSubscriber = null
  }
}

// ==================== CACHE UTILITIES ====================

interface CacheOptions<T> {
  ttl?: number // Time to live in seconds (default: 3600 = 1 hour)
  keyPrefix?: string
  serializer?: (data: T) => string
  deserializer?: (data: string) => T
}

const defaultCacheOptions: CacheOptions<any> = {
  ttl: 3600,
  keyPrefix: 'cache:',
  serializer: JSON.stringify,
  deserializer: JSON.parse
}

/**
 * Set cache value
 * تعيين قيمة في الذاكرة المؤقتة
 */
export async function setCache<T>(
  key: string,
  value: T,
  options: CacheOptions<T> = {}
): Promise<boolean> {
  try {
    const client = getRedisClient()
    const opts = { ...defaultCacheOptions, ...options }
    const fullKey = `${opts.keyPrefix}${key}`
    const serialized = opts.serializer!(value)
    
    await client.setex(fullKey, opts.ttl!, serialized)
    return true
  } catch (error) {
    console.error('[Cache] Set error:', error)
    return false
  }
}

/**
 * Get cache value
 * جلب قيمة من الذاكرة المؤقتة
 */
export async function getCache<T>(
  key: string,
  options: CacheOptions<T> = {}
): Promise<T | null> {
  try {
    const client = getRedisClient()
    const opts = { ...defaultCacheOptions, ...options }
    const fullKey = `${opts.keyPrefix}${key}`
    
    const data = await client.get(fullKey)
    
    if (!data) return null
    
    return opts.deserializer!(data)
  } catch (error) {
    console.error('[Cache] Get error:', error)
    return null
  }
}

/**
 * Delete cache key
 * حذف مفتاح من الذاكرة المؤقتة
 */
export async function deleteCache(key: string, prefix: string = defaultCacheOptions.keyPrefix!): Promise<boolean> {
  try {
    const client = getRedisClient()
    await client.del(`${prefix}${key}`)
    return true
  } catch (error) {
    console.error('[Cache] Delete error:', error)
    return false
  }
}

/**
 * Clear all cache with prefix
 * مسح جميع الذاكرة المؤقتة ببادئة معينة
 */
export async function clearCacheByPrefix(prefix: string = defaultCacheOptions.keyPrefix!): Promise<number> {
  try {
    const client = getRedisClient()
    const keys = await client.keys(`${prefix}*`)
    
    if (keys.length === 0) return 0
    
    return await client.del(...keys)
  } catch (error) {
    console.error('[Cache] Clear by prefix error:', error)
    return 0
  }
}

/**
 * Get or set cache (with factory function)
 * جلب أو تعيين قيمة مع دالة إنشاء
 */
export async function getOrSetCache<T>(
  key: string,
  factory: () => Promise<T>,
  options: CacheOptions<T> = {}
): Promise<T> {
  // Try to get from cache first
  const cached = await getCache<T>(key, options)
  if (cached !== null) {
    return cached
  }
  
  // Generate and cache the value
  const value = await factory()
  await setCache(key, value, options)
  
  return value
}

// ==================== RATE LIMITING (Redis-based) ====================

interface RateLimitConfig {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Maximum requests in window
  keyPrefix?: string
}

interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetTime: Date
  totalRequests: number
  retryAfter?: number
}

const DEFAULT_RATE_LIMITS: Record<string, RateLimitConfig> = {
  api: { windowMs: 60000, maxRequests: 100 }, // 100 req/min for API
  login: { windowMs: 900000, maxRequests: 5 }, // 5 attempts per 15 min for login
  signup: { windowMs: 3600000, maxRequests: 3 }, // 3 signups per hour
  search: { windowMs: 60000, maxRequests: 30 }, // 30 searches per minute
  message: { windowMs: 60000, maxRequests: 60 }, // 60 messages per minute
  upload: { windowMs: 3600000, maxRequests: 10 }, // 10 uploads per hour
  payment: { windowMs: 60000, maxRequests: 10 } // 10 payments per minute
}

/**
 * Check rate limit using Redis
 * التحقق من تحديد المعدل باستخدام Redis
 */
export async function checkRateLimit(
  identifier: string,
  action: keyof typeof DEFAULT_RATE_LIMITS | string,
  customConfig?: Partial<RateLimitConfig>
): Promise<RateLimitResult> {
  try {
    const config = customConfig 
      ? { ...DEFAULT_RATE_LIMITS.api, ...customConfig }
      : DEFAULT_RATE_LIMITS[action] || DEFAULT_RATE_LIMITS.api
    
    const client = getRedisClient()
    const key = `ratelimit:${action}:${identifier}`
    const now = Date.now()
    const windowStart = now - config.windowMs
    
    // Use Redis sorted set for efficient range queries
    const multi = client.multi()
    
    // Remove old entries outside the window
    multi.zremrangebyscore(key, '-inf', windowStart)
    
    // Add current request
    multi.zadd(key, now.toString(), `${now}-${Math.random().toString(36).substr(2, 9)}`)
    
    // Count requests in window
    multi.zcard(key)
    
    // Set expiry on the key
    multi.pexpire(key, config.windowMs + 1000)
    
    const results = await multi.exec()
    
    if (!results || !results[2]) {
      throw new Error('Failed to execute rate limit commands')
    }
    
    const currentCount = results[2][1] as number
    const allowed = currentCount <= config.maxRequests
    
    // Calculate reset time (when oldest entry expires)
    const oldestEntry = await client.zrange(key, 0, 0, 'WITHSCORES')
    let resetTime = new Date(now + config.windowMs)
    
    if (oldestEntry && oldestEntry.length > 0) {
      resetTime = new Date(parseInt(oldestEntry[1]) + config.windowMs)
    }
    
    return {
      allowed,
      remaining: Math.max(0, config.maxRequests - currentCount),
      resetTime,
      totalRequests: currentCount,
      retryAfter: allowed ? undefined : Math.ceil((resetTime.getTime() - now) / 1000)
    }
    
  } catch (error) {
    console.error('[RateLimit] Error:', error)
    
    // On Redis failure, allow request but log warning
    console.warn('[RateLimit] Redis unavailable, allowing request')
    return {
      allowed: true,
      remaining: 999,
      resetTime: new Date(Date.now() + 60000),
      totalRequests: 0
    }
  }
}

/**
 * Reset rate limit for identifier
 * إعادة تعيين تحديد المعدل
 */
export async function resetRateLimit(
  identifier: string,
  action: string
): Promise<boolean> {
  try {
    const client = getRedisClient()
    await client.del(`ratelimit:${action}:${identifier}`)
    return true
  } catch (error) {
    console.error('[RateLimit] Reset error:', error)
    return false
  }
}

// ==================== SESSION MANAGEMENT ====================

interface SessionData {
  userId: string
  role: string
  createdAt: number
  lastAccessedAt: number
  data?: Record<string, any>
}

/**
 * Create session in Redis
 * إنشاء جلسة في Redis
 */
export async function createSession(
  sessionId: string,
  userId: string,
  role: string,
  data?: Record<string, any>,
  ttlSeconds: number = 86400 // 24 hours
): Promise<boolean> {
  try {
    const client = getRedisClient()
    const sessionData: SessionData = {
      userId,
      role,
      createdAt: Date.now(),
      lastAccessedAt: Date.now(),
      data
    }
    
    await client.setex(
      `session:${sessionId}`,
      ttlSeconds,
      JSON.stringify(sessionData)
    )
    
    return true
  } catch (error) {
    console.error('[Session] Create error:', error)
    return false
  }
}

/**
 * Get session from Redis
 * جلب جلسة من Redis
 */
export async function getSession(sessionId: string): Promise<SessionData | null> {
  try {
    const client = getRedisClient()
    const data = await client.get(`session:${sessionId}`)
    
    if (!data) return null
    
    const session = JSON.parse(data) as SessionData
    
    // Update last accessed time
    await client.expire(`session:${sessionId}`, 86400)
    
    return session
  } catch (error) {
    console.error('[Session] Get error:', error)
    return null
  }
}

/**
 * Destroy session
 * تدمير الجلسة
 */
export async function destroySession(sessionId: string): Promise<boolean> {
  try {
    const client = getRedisClient()
    await client.del(`session:${sessionId}`)
    return true
  } catch (error) {
    console.error('[Session] Destroy error:', error)
    return false
  }
}

// ==================== PUB/SUB FOR REAL-TIME ====================

type ChannelHandler = (channel: string, message: string) => void

const channelHandlers = new Map<string, Set<ChannelHandler>>()

/**
 * Subscribe to a channel
 * الاشتراك في قناة
 */
export async function subscribe(
  channels: string[],
  handler: ChannelHandler
): Promise<void> {
  try {
    const sub = getRedisSubscriber()
    
    for (const channel of channels) {
      if (!channelHandlers.has(channel)) {
        channelHandlers.set(channel, new Set())
      }
      channelHandlers.get(channel)!.add(handler)
      
      sub.subscribe(channel)
    }
    
    sub.on('message', (channel, message) => {
      const handlers = channelHandlers.get(channel)
      if (handlers) {
        handlers.forEach(h => h(channel, message))
      }
    })
    
  } catch (error) {
    console.error('[PubSub] Subscribe error:', error)
  }
}

/**
 * Unsubscribe from channels
 * إلغاء الاشتراك
 */
export async function unsubscribe(channels: string[]): Promise<void> {
  try {
    const sub = getRedisSubscriber()
    
    for (const channel of channels) {
      channelHandlers.delete(channel)
      sub.unsubscribe(channel)
    }
  } catch (error) {
    console.error('[PubSub] Unsubscribe error:', error)
  }
}

/**
 * Publish message to channel
 * نشر رسالة في قناة
 */
export async function publish(channel: string, message: string): Promise<number> {
  try {
    const client = getRedisClient()
    return await client.publish(channel, message)
  } catch (error) {
    console.error('[PubSub] Publish error:', error)
    return 0
  }
}

// ==================== COUNTERS & ATOMIC OPERATIONS ====================

/**
 * Increment counter
 * زيادة عداد
 */
export async function incrementCounter(
  key: string,
  amount: number = 1,
  ttlSeconds?: number
): Promise<number> {
  try {
    const client = getRedisClient()
    const fullKey = `counter:${key}`
    
    let newValue: number
    
    if (ttlSeconds) {
      const multi = client.multi()
      multi.incrby(fullKey, amount)
      multi.pexpire(fullKey, ttlSeconds * 1000)
      const results = await multi.exec()
      newValue = results?.[0]?.[1] as number || 0
    } else {
      newValue = await client.incrby(fullKey, amount)
    }
    
    return newValue
  } catch (error) {
    console.error('[Counter] Increment error:', error)
    return 0
  }
}

/**
 * Decrement counter
 * نقص عداد
 */
export async function decrementCounter(
  key: string,
  amount: number = 1
): Promise<number> {
  try {
    const client = getRedisClient()
    return await client.decrby(`counter:${key}`, amount)
  } catch (error) {
    console.error('[Counter] Decrement error:', error)
    return 0
  }
}

/**
 * Get counter value
 * جلب قيمة عداد
 */
export async function getCounter(key: string): Promise<number> {
  try {
    const client = getRedisClient()
    const value = await client.get(`counter:${key}`)
    return parseInt(value || '0')
  } catch (error) {
    console.error('[Counter] Get error:', error)
    return 0
  }
}

// ==================== LOCKING (Distributed Locks) ====================

interface LockOptions {
  ttlMs: number // Auto-release after this time
  retryCount?: number
  retryDelayMs?: number
}

/**
 * Acquire distributed lock
 * الحصول على قفل موزع
 */
export async function acquireLock(
  lockKey: string,
  ownerId: string,
  options: LockOptions
): Promise<boolean> {
  try {
    const client = getRedisClient()
    const fullKey = `lock:${lockKey}`
    
    // SET NX EX - only set if not exists, with expiry
    const result = await client.set(
      fullKey,
      ownerId,
      'NX', // Only if not exists
      'EX', // Expire in seconds
      Math.ceil(options.ttlMs / 1000)
    )
    
    return result === 'OK'
  } catch (error) {
    console.error('[Lock] Acquire error:', error)
    return false
  }
}

/**
 * Release distributed lock
 * إطلاق قفل موزع
 */
export async function releaseLock(
  lockKey: string,
  ownerId: string
): Promise<boolean> {
  try {
    const client = getRedisClient()
    const fullKey = `lock:${lockKey}`
    
    // Only release if we own the lock (Lua script for atomicity)
    const script = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else
        return 0
      end
    `
    
    const result = await client.eval(script, 1, fullKey, ownerId)
    return result === 1
  } catch (error) {
    console.error('[Lock] Release error:', error)
    return false
  }
}

// ==================== HEALTH CHECK ====================

/**
 * Check Redis health
 * فحص صحة Redis
 */
export async function healthCheck(): Promise<{
  status: 'healthy' | 'degraded' | 'unhealthy'
  latency: number
  memoryUsage?: number
  connectedClients?: number
}> {
  const start = Date.now()
  
  try {
    const client = getRedisClient()
    
    // Run multiple checks
    const [pong, info] = await Promise.all([
      client.ping(),
      client.info('memory clients')
    ])
    
    const latency = Date.now() - start
    
    if (pong !== 'PONG') {
      return { status: 'unhealthy', latency }
    }
    
    // Parse info
    const memoryMatch = info.match(/used_memory_human:(.*)/i)
    const clientsMatch = info.match(/connected_clients:(\d+)/i)
    
    return {
      status: latency < 50 ? 'healthy' : 'degraded',
      latency,
      memoryUsage: memoryMatch ? parseFloat(memoryMatch[1]) : undefined,
      connectedClients: clientsMatch ? parseInt(clientsMatch[1]) : undefined
    }
    
  } catch (error) {
    return {
      status: 'unhealthy',
      latency: Date.now() - start
    }
  }
}

// ==================== EXPORTS ====================

export default {
  getRedisClient,
  getRedisSubscriber,
  isRedisConnected,
  closeRedisConnections,
  setCache,
  getCache,
  deleteCache,
  clearCacheByPrefix,
  getOrSetCache,
  checkRateLimit,
  resetRateLimit,
  createSession,
  getSession,
  destroySession,
  subscribe,
  unsubscribe,
  publish,
  incrementCounter,
  decrementCounter,
  getCounter,
  acquireLock,
  releaseLock,
  healthCheck
}
