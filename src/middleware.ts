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
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/forgot-password',
  '/api/lawyers/available',
  '/api/consultations/commission',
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

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const startTime = Date.now();

  // Skip for static files and Next.js internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') && !pathname.endsWith('.tsx')
  ) {
    return NextResponse.next();
  }

  // ==================== ORIGIN VALIDATION ====================
  if (!isValidOrigin(request)) {
    console.warn(`Blocked request from invalid origin: ${request.headers.get('origin')}`);
    return new NextResponse(
      JSON.stringify({ error: 'Origin not allowed' }),
      { status: 403, headers: { 'content-type': 'application/json' } }
    );
  }

  // ==================== RATE LIMITING ====================
  const clientIdentifier = getClientIdentifier(request);
  
  // General API rate limiting
  if (pathname.startsWith('/api/')) {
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

  // ==================== SUSPICIOUS ACTIVITY DETECTION ====================
  const userAgent = request.headers.get('user-agent');
  const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
  
  const suspiciousCheck = detectSuspiciousActivity(
    userAgent,
    ipAddress,
    1, // Single request
    60000 // 1 minute window
  );

  if (suspiciousCheck.isSuspicious && suspiciousCheck.riskLevel === 'critical') {
    console.warn(`Critical risk request blocked from ${anonymizeIP(ipAddress)}:`, suspiciousCheck.reasons);
    
    return new NextResponse(
      JSON.stringify({ error: 'Request blocked due to suspicious activity' }),
      { status: 403, headers: { 'content-type': 'application/json' } }
    );
  }

  // ==================== PUBLIC ROUTES ====================
  if (isPublicRoute(pathname)) {
    const response = NextResponse.next();
    addSecurityHeaders(response);
    
    // Add rate limit headers for API routes
    if (pathname.startsWith('/api/')) {
      const rateLimitResult = checkAPIRateLimit(clientIdentifier);
      Object.entries(getRateLimitHeaders(rateLimitResult)).forEach(([key, value]) => {
        response.headers.set(key, value);
      });
    }
    
    return response;
  }

  // ==================== AUTHENTICATION CHECK ====================
  const authHeader = request.headers.get('authorization');
  let authToken = authHeader?.replace('Bearer ', '');
  
  // Also check cookie for web requests
  if (!authToken) {
    authToken = request.cookies.get(SECURITY_CONFIG.session.cookieName)?.value;
  }

  if (!authToken) {
    // Redirect to login for page requests
    if (!pathname.startsWith('/api/')) {
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      
      const response = NextResponse.redirect(loginUrl);
      addSecurityHeaders(response);
      return response;
    }

    // Return 401 for API requests
    return new NextResponse(
      JSON.stringify({ error: 'Authentication required' }),
      { 
        status: 401, 
        headers: { 'content-type': 'application/json' },
      }
    );
  }

  // Verify token
  const userPayload = await verifyToken(authToken, SECURITY_CONFIG.jwt.secret);

  if (!userPayload) {
    // Token invalid or expired
    
    // For API requests, return 401
    if (pathname.startsWith('/api/')) {
      return new NextResponse(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { 
          status: 401, 
          headers: { 'content-type': 'application/json' },
        }
      );
    }

    // For page requests, redirect to login
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    loginUrl.searchParams.set('session_expired', 'true');
    
    const response = NextResponse.redirect(loginUrl);
    addSecurityHeaders(response);
    return response;
  }

  // ==================== CSRF PROTECTION ====================
  if (!validateCSRF(request)) {
    return new NextResponse(
      JSON.stringify({ error: 'Invalid CSRF token' }),
      { 
        status: 403, 
        headers: { 'content-type': 'application/json' },
      }
    );
  }

  // ==================== ROLE-BASED ACCESS CONTROL ====================
  
  // Check role-based route access
  for (const [route, allowedRoles] of Object.entries(ROLE_REQUIRED_ROUTES)) {
    if (pathname.startsWith(route)) {
      const userRole = userPayload.role as keyof typeof ROLE_HIERARCHY;
      
      if (!allowedRoles.includes(userRole)) {
        if (pathname.startsWith('/api/')) {
          return new NextResponse(
            JSON.stringify({ error: 'Insufficient permissions' }),
            { status: 403, headers: { 'content-type': 'application/json' } }
          );
        }

        // Redirect to dashboard or home based on role
        const redirectUrl = new URL('/', request.url);
        const response = NextResponse.redirect(redirectUrl);
        addSecurityHeaders(response);
        return response;
      }
    }
  }

  // ==================== PERMISSION-BASED API ACCESS ====================
  
  if (pathname.startsWith('/api/')) {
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

  // ==================== ADD USER CONTEXT TO HEADERS ====================
  const response = NextResponse.next();
  
  // Pass user info to API routes via headers (server-side only)
  if (pathname.startsWith('/api/')) {
    response.headers.set('x-user-id', userPayload.userId);
    response.headers.set('x-user-email', userPayload.email);
    response.headers.set('x-user-role', userPayload.role);
  }

  // Add security headers
  addSecurityHeaders(response);

  // Log API performance (in development)
  if (process.env.NODE_ENV !== 'production' && pathname.startsWith('/api/')) {
    const duration = Date.now() - startTime;
    console.log(`[API] ${methodPath || request.method + ' ' + pathname} - ${duration}ms`);
  }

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
