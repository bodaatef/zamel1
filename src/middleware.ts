/**
 * Zameel Security Middleware
 * middleware الأمان لمنصة زميل
 */

import { NextRequest, NextResponse } from 'next/server';
import { 
  SECURITY_CONFIG, 
  ROLES, 
  ROLE_HIERARCHY,
  hasPermission,
  detectSuspiciousActivity,
  anonymizeIP,
} from '@/lib/auth/security';
import { verifyToken, decodeToken } from '@/lib/auth/jwt';
import { checkRateLimit, checkAPIRateLimit, getRateLimitHeaders } from '@/lib/auth/rate-limit';

// ==================== ROUTE PROTECTION CONFIG ====================

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/auth/login',
  '/auth/register',
  '/opportunities',
  '/how-it-works',
  '/for-lawyers',
  '/for-offices',
  '/faq',
  '/pricing',
  '/about',
  '/consultations',
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/forgot-password',
  '/api/lawyers/available',
  '/api/consultations/commission',
  '/api/health',
  '/api/opportunities',
  '/api/linkedin/search',
];

// API routes and their required permissions
const API_ROUTE_PERMISSIONS: Record<string, string[]> = {
  // Consultations
  'POST:/api/consultations': ['consultations:create'],
  'GET:/api/consultations': ['consultations:read'],
  
  // User profile
  'PUT:/api/user/profile': ['profile:edit_own'],
  'GET:/api/user/profile': ['users:read'],
  
  // Opportunities (office owner+)
  'POST:/api/opportunities': ['opportunities:create'],
  'PUT:/api/opportunities': ['opportunities:update'],
  'DELETE:/api/opportunities': ['opportunities:delete'],
  
  // Admin routes
  'GET:/api/admin': ['platform:analytics'],
  'POST:/api/admin/users': ['users:create'],
  'PUT:/api/admin/users': ['users:update'],
  'DELETE:/api/admin/users': ['users:delete'],
};

// Routes that require specific roles
const ROLE_REQUIRED_ROUTES: Record<string, string[]> = {
  '/dashboard/admin': [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  '/dashboard/office': [ROLES.OFFICE_OWNER, ROLES.OFFICE_RECRUITER, ROLES.OFFICE_REVIEWER],
  '/dashboard/lawyer': [ROLES.REGISTERED_LAWYER, ROLES.TRAINEE_LAWYER, ROLES.LAW_GRADUATE, ROLES.LAW_STUDENT],
};

// ==================== HELPER FUNCTIONS ====================

/**
 * Check if a route is public
 */
function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(route => 
    pathname === route || pathname.startsWith(route + '/')
  );
}

/**
 * Get client identifier for rate limiting
 */
function getClientIdentifier(request: NextRequest): string {
  // Try to get from token first
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const payload = decodeToken(token);
    if (payload?.userId) {
      return `user:${payload.userId}`;
    }
  }

  // Fall back to IP
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 
             request.headers.get('x-real-ip') || 
             'unknown';
  return `ip:${ip}`;
}

/**
 * Validate request origin
 */
function isValidOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // Same-origin requests

  return SECURITY_CONFIG.cors.allowedOrigins.includes(origin);
}

/**
 * Check CSRF token for state-changing requests
 */
function validateCSRF(request: NextRequest): boolean {
  // Only check for state-changing methods
  const method = request.method;
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return true;
  }

  // Skip for API calls with Bearer token (they have their own auth)
  if (request.headers.get('authorization')?.startsWith('Bearer ')) {
    return true;
  }

  const csrfToken = request.headers.get('x-csrf-token');
  const sessionCSRF = request.cookies.get('_csrf')?.value;

  if (!csrfToken || !sessionCSRF) {
    return false;
  }

  // Simple comparison (use timing-safe comparison in production)
  return csrfToken === sessionCSRF;
}

/**
 * Add security headers to response
 */
function addSecurityHeaders(response: NextResponse): NextResponse {
  // Remove headers that might leak information
  response.headers.delete('x-powered-by');

  // Add security headers
  const headers = {
    // Prevent clickjacking
    'X-Frame-Options': 'DENY',
    
    // Prevent MIME type sniffing
    'X-Content-Type-Options': 'nosniff',
    
    // XSS Protection
    'X-XSS-Protection': '1; mode=block',
    
    // Referrer Policy
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    
    // Content Security Policy
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://api.linkedin.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
    
    // Permissions Policy
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    
    // Strict Transport Security (HTTPS only)
    ...(process.env.NODE_ENV === 'production' ? {
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    } : {}),
  };

  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value);
  }

  return response;
}

// ==================== MAIN MIDDLEWARE ====================

// ==================== FAST PATH CHECKS (pre-computed) ====================
const STATIC_EXT = /\.(css|js|svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|eot|map|json|txt|xml|rss|atom)$/;
const API_PREFIX_LEN = 4; // '/api/'.length
const PUBLIC_SET = new Set(PUBLIC_ROUTES);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ==================== ULTRA-FAST PATH: Static files ====================
  // This check runs first and skips everything for static assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/favicon') ||
    (pathname.length > 1 && STATIC_EXT.test(pathname))
  ) {
    return NextResponse.next();
  }

  // ==================== FAST PATH: Public page routes ====================
  // Check the Set (O(1)) for known public pages - skip ALL security for these
  if (PUBLIC_SET.has(pathname)) {
    return NextResponse.next();
  }

  // ==================== API FAST PATH ====================
  const isAPI = pathname.charCodeAt(1) === 97 && pathname.charCodeAt(2) === 112 && pathname.charCodeAt(3) === 105; // '/api'

  // Public API routes - no auth needed
  if (isAPI) {
    for (const route of PUBLIC_ROUTES) {
      if (route.startsWith('/api/') && (pathname === route || pathname.startsWith(route + '?'))) {
        const response = NextResponse.next();
        // Minimal security headers for public API
        response.headers.set('X-Content-Type-Options', 'nosniff');
        return response;
      }
    }
  }

  // ==================== SECURITY CHECKS (only for protected routes) ====================

  // Origin validation (lightweight)
  if (!isValidOrigin(request)) {
    return new NextResponse(
      JSON.stringify({ error: 'Origin not allowed' }),
      { status: 403, headers: { 'content-type': 'application/json' } }
    );
  }

  // Rate limiting for API routes
  if (isAPI) {
    const clientIdentifier = getClientIdentifier(request);
    const rateLimitResult = checkAPIRateLimit(clientIdentifier);

    if (!rateLimitResult.allowed) {
      return new NextResponse(
        JSON.stringify({
          error: 'Too many requests. Please try again later.',
          retryAfter: rateLimitResult.retryAfter,
        }),
        {
          status: 429,
          headers: {
            'content-type': 'application/json',
            ...getRateLimitHeaders(rateLimitResult),
          },
        }
      );
    }
  }

  // ==================== AUTH CHECK (protected routes only) ====================
  const authHeader = request.headers.get('authorization');
  let authToken = authHeader?.replace('Bearer ', '');

  if (!authToken) {
    authToken = request.cookies.get(SECURITY_CONFIG.session.cookieName)?.value;
  }

  if (!authToken) {
    if (isAPI) {
      return new NextResponse(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { 'content-type': 'application/json' } }
      );
    }

    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    const response = NextResponse.redirect(loginUrl);
    addSecurityHeaders(response);
    return response;
  }

  // Verify token
  const userPayload = await verifyToken(authToken, SECURITY_CONFIG.jwt.secret);

  if (!userPayload) {
    if (isAPI) {
      return new NextResponse(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { 'content-type': 'application/json' } }
      );
    }

    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    loginUrl.searchParams.set('session_expired', 'true');
    const response = NextResponse.redirect(loginUrl);
    addSecurityHeaders(response);
    return response;
  }

  // CSRF protection for state-changing requests on protected routes
  if (!validateCSRF(request)) {
    return new NextResponse(
      JSON.stringify({ error: 'Invalid CSRF token' }),
      { status: 403, headers: { 'content-type': 'application/json' } }
    );
  }

  // Role-based access control
  for (const [route, allowedRoles] of Object.entries(ROLE_REQUIRED_ROUTES)) {
    if (pathname.startsWith(route)) {
      const userRole = userPayload.role as keyof typeof ROLE_HIERARCHY;

      if (!allowedRoles.includes(userRole)) {
        if (isAPI) {
          return new NextResponse(
            JSON.stringify({ error: 'Insufficient permissions' }),
            { status: 403, headers: { 'content-type': 'application/json' } }
          );
        }

        const redirectUrl = new URL('/', request.url);
        const response = NextResponse.redirect(redirectUrl);
        addSecurityHeaders(response);
        return response;
      }
    }
  }

  // Permission-based API access
  if (isAPI) {
    const methodPath = `${request.method}:${pathname.split('?')[0]}`;
    const requiredPermissions = API_ROUTE_PERMISSIONS[methodPath];

    if (requiredPermissions) {
      const userRole = userPayload.role as keyof typeof ROLE_HIERARCHY;

      for (const permission of requiredPermissions) {
        if (!hasPermission(userRole, permission as any)) {
          return new NextResponse(
            JSON.stringify({
              error: 'Insufficient permissions for this action',
              required: permission,
            }),
            { status: 403, headers: { 'content-type': 'application/json' } }
          );
        }
      }
    }
  }

  // Pass user context to API routes
  const response = NextResponse.next();

  if (isAPI) {
    response.headers.set('x-user-id', userPayload.userId);
    response.headers.set('x-user-email', userPayload.email);
    response.headers.set('x-user-role', userPayload.role);
    response.headers.set('X-Content-Type-Options', 'nosniff');
  }

  addSecurityHeaders(response);

  return response;
}

// Configure which routes the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
