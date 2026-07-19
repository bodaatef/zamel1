/**
 * Rate Limiting System
 * نظام تحديد معدل الطلبات للحماية من الهجمات
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
  lastRequest: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
}

// In-memory store (in production, use Redis)
const rateLimitStore = new Map<string, RateLimitEntry>();

// Cleanup interval (every 5 minutes)
const CLEANUP_INTERVAL = 5 * 60 * 1000;

// Start cleanup
if (typeof globalThis !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitStore.entries()) {
      if (now > entry.resetTime) {
        rateLimitStore.delete(key);
      }
    }
  }, CLEANUP_INTERVAL);
}

/**
 * Check rate limit for a given identifier
 */
export function checkRateLimit(
  identifier: string,
  options: {
    windowMs?: number; // Time window in milliseconds
    maxRequests?: number; // Max requests in window
  } = {}
): RateLimitResult {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes default
    maxRequests = 100,
  } = options;

  const now = Date.now();
  const entry = rateLimitStore.get(identifier);

  // No existing entry - create new one
  if (!entry || now > entry.resetTime) {
    const newEntry: RateLimitEntry = {
      count: 1,
      resetTime: now + windowMs,
      lastRequest: now,
    };
    
    rateLimitStore.set(identifier, newEntry);
    
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetTime: newEntry.resetTime,
    };
  }

  // Entry exists and within window
  if (entry.count >= maxRequests) {
    // Rate limited
    return {
      allowed: false,
      remaining: 0,
      resetTime: entry.resetTime,
      retryAfter: Math.ceil((entry.resetTime - now) / 1000),
    };
  }

  // Increment count
  entry.count++;
  entry.lastRequest = now;
  
  return {
    allowed: true,
    remaining: maxRequests - entry.count,
    resetTime: entry.resetTime,
  };
}

/**
 * Specific rate limiter for login attempts (more strict)
 */
export function checkLoginRateLimit(identifier: string): RateLimitResult {
  return checkRateLimit(`login:${identifier}`, {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5, // 5 attempts per 15 minutes
  });
}

/**
 * Specific rate limiter for consultation bookings
 */
export function checkConsultationRateLimit(identifier: string): RateLimitResult {
  return checkRateLimit(`consultation:${identifier}`, {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 10, // 10 bookings per hour
  });
}

/**
 * Specific rate limiter for API calls (general)
 */
export function checkAPIRateLimit(identifier: string): RateLimitResult {
  return checkRateLimit(`api:${identifier}`, {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 200, // 200 requests per 15 minutes
  });
}

/**
 * Get rate limit headers for response
 */
export function getRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': String(100),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetTime / 1000)),
    ...(result.retryAfter ? { 'Retry-After': String(result.retryAfter) } : {}),
  };
}

/**
 * Clear rate limit entry (e.g., after successful login)
 */
export function clearRateLimit(identifier: string): void {
  rateLimitStore.delete(identifier);
}

/**
 * Get current rate limit status (for display purposes)
 */
export function getRateLimitStatus(identifier: string): {
  currentCount: number;
  maxCount: number;
  resetTime: number;
  isLimited: boolean;
} | null {
  const entry = rateLimitStore.get(identifier);
  if (!entry) return null;

  return {
    currentCount: entry.count,
    maxCount: 100,
    resetTime: entry.resetTime,
    isLimited: entry.count >= 100,
  };
}
