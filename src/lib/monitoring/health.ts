/**
 * Health Check & Monitoring System
 * نظام الفحص الصحي والمراقبة
 */

import { db } from '@/lib/db';

interface ServiceHealth {
  name: string;
  status: 'up' | 'down' | 'degraded' | 'unknown';
  latency?: number;
  message?: string;
}

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  environment: string;
  services: ServiceHealth[];
}

// ==================== ERROR TRACKING ====================

class ErrorTracker {
  private errors = new Map<string, number>();
  private recent: Array<{ message: string; timestamp: Date }> = [];
  private maxRecent = 50;

  track(error: Error): void {
    const key = error.message.slice(0, 100);
    this.errors.set(key, (this.errors.get(key) ?? 0) + 1);
    this.recent.unshift({ message: error.message.slice(0, 500), timestamp: new Date() });
    if (this.recent.length > this.maxRecent) this.recent = this.recent.slice(0, this.maxRecent);
  }

  getMetrics() {
    return {
      count: Array.from(this.errors.values()).reduce((s, c) => s + c, 0),
      byType: Object.fromEntries(this.errors),
      recent: this.recent.map(e => ({ ...e, timestamp: e.timestamp.toISOString() })),
    };
  }
}

export const errorTracker = new ErrorTracker();

// ==================== REQUEST TRACKING ====================

class RequestTracker {
  private requests: Array<{ timestamp: Date; duration: number; path: string; status: number }> = [];
  private windowMs = 60_000;

  track(path: string, _method: string, status: number, duration: number): void {
    this.requests.push({ timestamp: new Date(), duration, path, status });
    const cutoff = Date.now() - this.windowMs;
    while (this.requests.length > 0 && this.requests[0].timestamp.getTime() < cutoff) {
      this.requests.shift();
    }
  }

  getMetrics() {
    const now = Date.now();
    const recent = this.requests.filter(r => r.timestamp.getTime() >= now - this.windowMs);
    const errors = recent.filter(r => r.status >= 400);
    const totalDuration = recent.reduce((s, r) => s + r.duration, 0);
    return {
      requestsPerSecond: recent.length / (this.windowMs / 1000),
      avgResponseTime: recent.length > 0 ? Math.round(totalDuration / recent.length) : 0,
      errorRate: recent.length > 0 ? Math.round((errors.length / recent.length) * 10000) / 100 : 0,
      totalRequests: recent.length,
    };
  }
}

export const requestTracker = new RequestTracker();

// ==================== HEALTH CHECKS ====================

async function checkDatabase(): Promise<ServiceHealth> {
  const start = Date.now();
  try {
    await db.$queryRaw`SELECT 1`;
    const latency = Date.now() - start;
    return { name: 'database', status: latency < 100 ? 'up' : 'degraded', latency, message: `${latency}ms` };
  } catch (error) {
    return { name: 'database', status: 'down', latency: Date.now() - start, message: String(error) };
  }
}

function checkSystem(): ServiceHealth {
  try {
    const os = require('os');
    const load = os.loadavg();
    const heapPct = Math.round((process.memoryUsage().heapUsed / process.memoryUsage().heapTotal) * 100);
    return {
      name: 'system',
      status: heapPct < 85 ? 'up' : 'degraded',
      message: `Load: ${load[0].toFixed(2)} | Heap: ${heapPct}% | RSS: ${Math.round(process.memoryUsage().rss / 1024 / 1024)}MB`,
    };
  } catch {
    return { name: 'system', status: 'unknown', message: 'Unable to gather metrics' };
  }
}

export async function getHealthStatus(): Promise<HealthStatus> {
  const services = [await checkDatabase(), checkSystem()];
  const allUp = services.every(s => s.status === 'up');
  const someDown = services.some(s => s.status === 'down');

  return {
    status: allUp ? 'healthy' : someDown ? 'unhealthy' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    environment: process.env.NODE_ENV ?? 'development',
    services,
  };
}

export async function livenessCheck() {
  return { status: 'alive' as const, timestamp: new Date().toISOString() };
}

export async function readinessCheck() {
  const dbHealth = await checkDatabase();
  return {
    status: dbHealth.status !== 'down' ? ('ready' as const) : ('not_ready' as const),
    checks: [dbHealth],
    timestamp: new Date().toISOString(),
  };
}
