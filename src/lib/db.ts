import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;

export async function checkDatabaseHealth(): Promise<{ status: 'healthy' | 'degraded' | 'unhealthy'; latency: number }> {
  const startedAt = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    const latency = Date.now() - startedAt;
    return { status: latency < 250 ? 'healthy' : latency < 1000 ? 'degraded' : 'unhealthy', latency };
  } catch (error) {
    console.error('[Database] Health check failed:', error);
    return { status: 'unhealthy', latency: Date.now() - startedAt };
  }
}

export async function withRetry<T>(operation: () => Promise<T>, maxRetries = 3, delayMs = 100): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try { return await operation(); }
    catch (error) {
      lastError = error;
      const code = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code?: unknown }).code) : '';
      if (!['P2034', '40001', '40P01', '08006', '08001'].includes(code) || attempt === maxRetries) throw error;
      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
    }
  }
  throw lastError;
}

export default db;
