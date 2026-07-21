interface RateLimitEntry { count: number; resetTime: number; }
export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
}
const store = new Map<string, RateLimitEntry>();

function cleanup(now: number): void {
  if (store.size < 500 && Math.random() > 0.02) return;
  for (const [key, value] of store) if (value.resetTime <= now) store.delete(key);
}

export function checkRateLimit(
  identifier: string,
  options: { windowMs?: number; maxRequests?: number } = {},
): RateLimitResult {
  const windowMs = options.windowMs ?? 15 * 60 * 1000;
  const maxRequests = options.maxRequests ?? 100;
  const now = Date.now();
  cleanup(now);
  const current = store.get(identifier);
  if (!current || current.resetTime <= now) {
    const entry = { count: 1, resetTime: now + windowMs };
    store.set(identifier, entry);
    return { allowed: true, limit: maxRequests, remaining: maxRequests - 1, resetTime: entry.resetTime };
  }
  if (current.count >= maxRequests) {
    return {
      allowed: false,
      limit: maxRequests,
      remaining: 0,
      resetTime: current.resetTime,
      retryAfter: Math.max(1, Math.ceil((current.resetTime - now) / 1000)),
    };
  }
  current.count += 1;
  return { allowed: true, limit: maxRequests, remaining: maxRequests - current.count, resetTime: current.resetTime };
}

export function checkLoginRateLimit(identifier: string): RateLimitResult {
  return checkRateLimit(`login:${identifier}`, { windowMs: 15 * 60 * 1000, maxRequests: 5 });
}
export function clearLoginRateLimit(identifier: string): void { store.delete(`login:${identifier}`); }
export function checkApplicationRateLimit(identifier: string): RateLimitResult {
  return checkRateLimit(`application:${identifier}`, { windowMs: 60 * 60 * 1000, maxRequests: 20 });
}
export function checkAPIRateLimit(identifier: string): RateLimitResult {
  return checkRateLimit(`api:${identifier}`, { windowMs: 60 * 1000, maxRequests: 100 });
}
export function getRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetTime / 1000)),
    ...(result.retryAfter ? { 'Retry-After': String(result.retryAfter) } : {}),
  };
}
export function clearRateLimit(identifier: string): void { store.delete(identifier); }
export function getRateLimitStatus(identifier: string) {
  const entry = store.get(identifier);
  return entry ? { currentCount: entry.count, resetTime: entry.resetTime } : null;
}
