/**
 * Zameel Middleware — Edge Runtime compatible
 * No Node.js modules. Security headers + public route bypass.
 * JWT verification happens in route handlers (Node.js runtime).
 */

import { NextRequest, NextResponse } from 'next/server';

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
  '/api/auth',          // login (POST), current user (GET), logout (DELETE)
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/opportunities',
  '/api/health',
  '/api/platform/public',
];

const STATIC_RE = /\.(css|js|svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|eot|map|json|txt|xml|rss|atom)$/;

function securityHeaders(response: NextResponse): NextResponse {
  response.headers.delete('x-powered-by');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  return response;
}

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

function extractTokenFromRequest(request: NextRequest): string | null {
  const auth = request.headers.get('authorization');
  if (auth?.startsWith('Bearer ')) return auth.slice(7);
  const cookieHeader = request.headers.get('cookie') ?? '';
  const match = cookieHeader.match(/za_access=([^;]+)/);
  return match?.[1] ?? null;
}

function decodeJWTPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const decoded = atob(padded);
    const payload = JSON.parse(decoded);
    if (typeof payload.exp === 'number' && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function jsonError(message: string, status: number): NextResponse {
  const res = NextResponse.json({ success: false, error: message }, { status });
  return securityHeaders(res);
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isStatic(pathname)) return NextResponse.next();
  if (isPublicPage(pathname)) return securityHeaders(NextResponse.next());

  const token = extractTokenFromRequest(request);
  if (!token) {
    if (pathname.startsWith('/api/')) return jsonError('Authentication required', 401);
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return securityHeaders(NextResponse.redirect(loginUrl));
  }

  // Decode without verification — route handlers verify properly in Node.js
  const payload = decodeJWTPayload(token);
  if (!payload) {
    if (pathname.startsWith('/api/')) return jsonError('Invalid or expired token', 401);
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    loginUrl.searchParams.set('session_expired', 'true');
    return securityHeaders(NextResponse.redirect(loginUrl));
  }

  const response = NextResponse.next();
  if (typeof payload.sub === 'string') response.headers.set('x-user-id', payload.sub);
  if (typeof payload.email === 'string') response.headers.set('x-user-email', payload.email);
  if (typeof payload.role === 'string') response.headers.set('x-user-role', payload.role);
  if (typeof payload.officeId === 'string') response.headers.set('x-office-id', payload.officeId);

  return securityHeaders(response);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
