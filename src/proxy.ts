import { NextRequest, NextResponse } from 'next/server';
import { extractToken, verifyJWT } from '@/lib/auth/jwt';

const PUBLIC_PAGES = new Set([
  '/',
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
  '/opportunities',
  '/for-lawyers',
  '/for-offices',
  '/faq',
  '/pricing',
  '/about',
  '/terms',
  '/privacy',
  '/waitlist',
]);

const STATIC_RE = /\.(css|js|svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|eot|map|json|txt|xml|rss|atom)$/;

function isStatic(pathname: string): boolean {
  return pathname.startsWith('/_next') || pathname.startsWith('/static') || STATIC_RE.test(pathname);
}

function isPublicRequest(request: NextRequest): boolean {
  const { pathname } = request.nextUrl;
  if (PUBLIC_PAGES.has(pathname)) return true;
  if (pathname.startsWith('/opportunities/') && request.method === 'GET') return true;
  if (pathname === '/api/health' && request.method === 'GET') return true;
  if (pathname === '/api/auth' && (request.method === 'POST' || request.method === 'DELETE')) return true;
  if (pathname === '/api/auth/register' && request.method === 'POST') return true;
  if (pathname === '/api/auth/refresh' && request.method === 'POST') return true;
  if (pathname === '/api/auth/forgot-password' && request.method === 'POST') return true;
  if (pathname === '/api/auth/reset-password' && request.method === 'POST') return true;
  if (pathname === '/api/auth/verify-email/confirm' && request.method === 'POST') return true;
  if (pathname.startsWith('/api/opportunities') && request.method === 'GET') return true;
  if (pathname === '/api/platform/public' && request.method === 'GET') return true;
  if (pathname === '/api/reference' && request.method === 'GET') return true;
  return false;
}

function withSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.delete('x-powered-by');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  const scriptPolicy = process.env.NODE_ENV === 'development'
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";
  response.headers.set('Content-Security-Policy', [
    "default-src 'self'",
    scriptPolicy,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; '));
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  return response;
}

function downstream(request: NextRequest): NextResponse {
  const headers = new Headers(request.headers);
  headers.delete('x-user-id');
  headers.delete('x-user-email');
  headers.delete('x-user-role');
  headers.delete('x-office-id');
  return NextResponse.next({ request: { headers } });
}

function jsonError(error: string, status: number): NextResponse {
  return withSecurityHeaders(NextResponse.json({ success: false, error }, { status }));
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
    const origin = request.headers.get('origin');
    if (origin) {
      try {
        if (new URL(origin).origin !== request.nextUrl.origin) return jsonError('Cross-site request blocked', 403);
      } catch {
        return jsonError('Invalid request origin', 403);
      }
    }
  }
  if (isStatic(pathname)) return downstream(request);
  if (isPublicRequest(request)) return withSecurityHeaders(downstream(request));

  const token = extractToken(request);
  const payload = token ? verifyJWT(token, 'access') : null;
  if (!payload) {
    if (pathname.startsWith('/api/')) return jsonError('Authentication required', 401);
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', `${pathname}${request.nextUrl.search}`);
    return withSecurityHeaders(NextResponse.redirect(loginUrl));
  }

  const response = downstream(request);
  response.headers.set('x-user-id', payload.sub);
  response.headers.set('x-user-email', payload.email);
  response.headers.set('x-user-role', payload.role);
  if (payload.officeId) response.headers.set('x-office-id', payload.officeId);
  return withSecurityHeaders(response);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
