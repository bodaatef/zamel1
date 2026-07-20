/**
 * GET /api/health — Platform health check
 */

import { NextResponse } from 'next/server';
import { checkDatabaseHealth } from '@/lib/db';

export async function GET() {
  const startTime = Date.now();

  const dbHealth = await checkDatabaseHealth().catch(() => ({
    status: 'unhealthy' as const,
    latency: 0,
  }));

  const memory = (() => {
    const used = process.memoryUsage().heapUsed / 1024 / 1024;
    const total = process.memoryUsage().heapTotal / 1024 / 1024;
    const pct = Math.round((used / total) * 10000) / 100;
    return { usedMB: Math.round(used), totalMB: Math.round(total), percent: pct };
  })();

  const checks = {
    database: {
      status: dbHealth.status === 'healthy' ? 'pass' : dbHealth.status === 'degraded' ? 'warn' : 'fail',
      latency: dbHealth.latency,
    },
    memory: {
      status: memory.percent > 90 ? 'fail' : memory.percent > 75 ? 'warn' : 'pass',
      details: `${memory.usedMB}MB / ${memory.totalMB}MB (${memory.percent}%)`,
    },
  };

  const hasFail = Object.values(checks).some(c => c.status === 'fail');
  const hasWarn = Object.values(checks).some(c => c.status === 'warn');
  const overallStatus = hasFail ? 'unhealthy' : hasWarn ? 'degraded' : 'healthy';

  return NextResponse.json(
    {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: Math.round(process.uptime()),
      version: '0.3.0',
      environment: process.env.NODE_ENV ?? 'development',
      checks,
    },
    {
      status: hasFail ? 503 : 200,
      headers: {
        'x-response-time': `${Date.now() - startTime}ms`,
        'cache-control': 'no-cache, no-store, must-revalidate',
      },
    },
  );
}
