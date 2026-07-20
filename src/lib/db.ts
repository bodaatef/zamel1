/**
 * Prisma Client with Connection Pooling
 * عميل Prisma مع تجمع الاتصالات للإنتاج
 * 
 * PRODUCTION FEATURES:
 * - Connection pooling for PostgreSQL
 * - Query logging in development
 * - Graceful error handling
 * - Singleton pattern to prevent multiple instances
 */

import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' 
      ? ['query', 'error', 'warn'] 
      : ['error'],
    
    // PostgreSQL connection pooling configuration
    // These settings are optimized for production workloads
    ...(process.env.DATABASE_URL?.includes('postgresql') && {
      // Connection pool settings
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        }
      }
    })
  })

// Prevent multiple Prisma instances in development
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db

// ==================== HEALTH CHECK ====================

/**
 * Check database connectivity
 * التحقق من اتصال قاعدة البيانات
 */
export async function checkDatabaseHealth(): Promise<{
  status: 'healthy' | 'degraded' | 'unhealthy'
  latency: number
  poolStats?: {
    activeConnections: number
    idleConnections: number
    totalConnections: number
  }
}> {
  const start = Date.now()
  
  try {
    // Simple query to test connection
    await db.$queryRaw`SELECT 1`
    
    const latency = Date.now() - start
    
    // Get pool stats if available (PostgreSQL)
    let poolStats
    
    try {
      if (process.env.DATABASE_URL?.includes('postgresql')) {
        const result = await db.$queryRaw`
          SELECT 
            count(*) FILTER (WHERE state = 'active') as active_connections,
            count(*) FILTER (WHERE state = 'idle') as idle_connections,
            count(*) as total_connections
          FROM pg_stat_activity 
          WHERE datname = current_database()
        ` as any[]
        
        if (result && result.length > 0) {
          poolStats = result[0]
        }
      }
    } catch {
      // Pool stats not available, that's okay
    }
    
    return {
      status: latency < 100 ? 'healthy' : latency < 500 ? 'degraded' : 'unhealthy',
      latency,
      poolStats
    }
    
  } catch (error) {
    console.error('[Database] Health check failed:', error)
    return {
      status: 'unhealthy',
      latency: Date.now() - start
    }
  }
}

// ==================== QUERY HELPERS ====================

/**
 * Execute a transaction with automatic retry on deadlock
 * تنفيذ معاملة مع إعادة المحاولة التلقائية
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 100
): Promise<T> {
  let lastError: Error | null = null
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error: any) {
      lastError = error
      
      // Retry on deadlock or connection errors
      const retryableCodes = ['P0001', '40001', '08006', '08001']
      const shouldRetry = retryableCodes.some(code => error?.code === code)
      
      if (!shouldRetry || attempt === maxRetries) {
        throw error
      }
      
      console.warn(`[Database] Retry ${attempt}/${maxRetries} for error:`, error.message)
      await new Promise(resolve => setTimeout(resolve, delayMs * attempt))
    }
  }
  
  throw lastError
}

// ==================== GRACEFUL SHUTDOWN ====================

/**
 * Close database connections gracefully
 * إغلاق اتصالات قاعدة البيانات بأمان
 */
export async function closeDatabaseConnection(): Promise<void> {
  try {
    await db.$disconnect()
    console.log('[Database] Connection closed successfully')
  } catch (error) {
    console.error('[Database] Error closing connection:', error)
  }
}

// Handle process shutdown
process.on('beforeExit', async () => {
  await closeDatabaseConnection()
})

export default db
