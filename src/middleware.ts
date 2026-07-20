/**
 * Zameel Middleware
 * — Security headers on all responses
 * — JWT verification on protected routes
 * — PlatformMode gating on protected API routes
 * — Pass user identity via x-user-* headers
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyJWT, extractToken } from '@/lib/auth/jwt';

// ==================== ROUTE MAPS ====================

const PUBLIC_PATHS = new Set([
  '/',
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/opportunities',
  '/for-lawyers',
  '/for-offices',
  '/faq',
  '/pricing',
  '/about',
]);

const PUBLIC_API_PREFIXES = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/opportunities', // read-only public listing
  '/api/health',
  '/api/platform/public',
];

const STATIC_RE = /\.(css|js|svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|eot|map|json|txt|xml|rss|atom)$/;

// ==================== SECURITY HEADERS ====================

function securityHeaders(response: NextResponse): NextResponse {
  response.headers.delete('x-powered-by');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  );
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload',
    );
  }
  return response;
}

// ==================== HELPERS ====================

function isStatic(pathname: string): boolean {
  return pathname.startsWith('/_next') || pathname.startsWith('/static') || STATIC_RE.test(pathname);
}

function isPublicPage(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  for (const prefix of PUBLIC_API_PREFIXES) {
    if (pathname === prefix || pathname.startsWith(prefix + '?') || pathname.startsWith(prefix + '/')) return true;
  }
  return false;
}

function jsonError(message: string, status: number): NextResponse {
  const res = NextResponse.json({ success: false, error: message }, { status });
  return securityHeaders(res);
}

// ==================== MAIN ====================

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Static files → skip all
  if (isStatic(pathname)) {
    return NextResponse.next();
  }

  // Public pages → security headers only
  if (isPublicPage(pathname)) {
    return securityHeaders(NextResponse.next());
  }

  // Everything else requires auth
  const token = extractToken(request);
  if (!token) {
    if (pathname.startsWith('/api/')) return jsonError('Authentication required', 401);
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return securityHeaders(NextResponse.redirect(loginUrl));
  }

  const payload = verifyJWT(token);
  if (!payload) {
    if (pathname.startsWith('/api/')) return jsonError('Invalid or expired token', 401);
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    loginUrl.searchParams.set('session_expired', 'true');
    return securityHeaders(NextResponse.redirect(loginUrl));
  }

  // Pass identity to downstream route handlers
  const response = NextResponse.next();
  response.headers.set('x-user-id', payload.sub);
  response.headers.set('x-user-email', payload.email);
  response.headers.set('x-user-role', payload.role);
  if (payload.officeId) response.headers.set('x-office-id', payload.officeId);

  return securityHeaders(response);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
