/**
 * Authentication API Routes
 * واجهات المصادقة المحمية
 */

import { NextRequest, NextResponse } from 'next/server';
import { 
  validatePassword, 
  validateEmail, 
  generateSecureToken,
  sanitizeInput,
  detectSuspiciousActivity,
} from '@/lib/auth/security';
import { createToken, generateAuthTokens, verifyToken } from '@/lib/auth/jwt';
import { checkLoginRateLimit, getRateLimitHeaders } from '@/lib/auth/rate-limit';
import { SECURITY_CONFIG } from '@/lib/auth/security';

// Mock user database (in production, use real DB)
const users = new Map([
  ['admin@zameel.com', {
    id: 'user-1',
    email: 'admin@zameel.com',
    passwordHash: '$2b$12$hashed_password_here',
    name: 'مدير النظام',
    role: 'SUPER_ADMIN',
    status: 'ACTIVE',
    emailVerified: true,
  }],
]);

// Failed login attempts tracker
const failedAttempts = new Map<string, { count: number; lockUntil?: number }>();

/**
 * POST /api/auth/login - Secure login endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, rememberMe = false } = body;

    // ==================== INPUT VALIDATION ====================
    
    // Check required fields
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'البريد الإلكتروني وكلمة المرور مطلوبان' },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedEmail = sanitizeInput(email.trim().toLowerCase());
    const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
    const userAgent = request.headers.get('user-agent') || '';

    // Validate email format
    if (!validateEmail(sanitizedEmail)) {
      return NextResponse.json(
        { success: false, error: 'صيغة البريد الإلكتروني غير صحيحة' },
        { status: 400 }
      );
    }

    // ==================== RATE LIMITING ====================
    
    const rateLimitKey = `login:${sanitizedEmail}:${clientIP}`;
    const rateLimitResult = checkLoginRateLimit(rateLimitKey);
    
    if (!rateLimitResult.allowed) {
      // Log suspicious activity
      console.warn(`Rate limited login attempt for ${sanitizedEmail} from ${clientIP}`);
      
      return NextResponse.json(
        { 
          success: false, 
          error: 'محاولات تسجيل دخول كثيرة جداً. يرجى المحاولة بعد 15 دقيقة.',
          retryAfter: rateLimitResult.retryAfter,
        },
        { 
          status: 429,
          headers: getRateLimitHeaders(rateLimitResult),
        }
      );
    }

    // ==================== SUSPICIOUS ACTIVITY CHECK ====================
    
    const activityCheck = detectSuspiciousActivity(userAgent, clientIP, 1, 60000);
    if (activityCheck.riskLevel === 'critical') {
      return NextResponse.json(
        { success: false, error: 'تم حظر هذا الطلب لأسباب أمنية' },
        { status: 403 }
      );
    }

    // ==================== ACCOUNT LOCKOUT CHECK ====================
    
    const failedAttempt = failedAttempts.get(sanitizedEmail);
    if (failedAttempt && failedAttempt.lockUntil && Date.now() < failedAttempt.lockUntil) {
      const remainingMinutes = Math.ceil((failedAttempt.lockUntil - Date.now()) / 60000);
      
      return NextResponse.json(
        { 
          success: false, 
          error: `الحساب مقفل مؤقتاً. يرجى المحاولة بعد ${remainingMinutes} دقيقة.`,
          locked: true,
          lockoutRemaining: remainingMinutes * 60,
        },
        { status: 423 } // Locked
      );
    }

    // ==================== USER LOOKUP ====================
    
    const user = users.get(sanitizedEmail);
    
    // Don't reveal if user exists or not (prevent enumeration)
    const simulatedDelay = Math.random() * 200 + 100; // 100-300ms
    await new Promise(resolve => setTimeout(resolve, simulatedDelay));

    if (!user) {
      // Record failed attempt
      recordFailedAttempt(sanitizedEmail);
      
      return NextResponse.json(
        { success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' },
        { status: 401 }
      );
    }

    // Check account status
    if (user.status !== 'ACTIVE') {
      let statusMessage = '';
      
      switch (user.status) {
        case 'SUSPENDED':
          statusMessage = 'الحساب معلق. يرجى التواصل مع الدعم الفني.';
          break;
        case 'BANNED':
          statusMessage = 'تم حظر هذا الحساب.';
          break;
        case 'PENDING_VERIFICATION':
          statusMessage = 'يرجى تفعيل حسابك أولاً عبر رابط التأكيد المرسل لبريدك.';
          break;
        default:
          statusMessage = 'هذا الحساب غير نشط.';
      }
      
      return NextResponse.json(
        { success: false, error: statusMessage },
        { status: 403 }
      );
    }

    // ==================== PASSWORD VERIFICATION ====================
    
    // In production, use bcrypt.compare()
    // This is a simplified version for demo
    const isPasswordValid = password === 'demo1234'; // Demo only!
    
    if (!isPasswordValid) {
      recordFailedAttempt(sanitizedEmail);
      
      return NextResponse.json(
        { success: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' },
        { status: 401 }
      );
    }

    // ==================== SUCCESSFUL LOGIN ====================
    
    // Clear failed attempts on successful login
    failedAttempts.delete(sanitizedEmail);
    
    // Generate session ID
    const sessionId = generateSecureToken(32);

    // Create JWT tokens
    const tokens = await generateAuthTokens({
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionId,
      rememberMe,
    });

    // Create response with security headers
    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          emailVerified: user.emailVerified,
        },
        tokens: {
          accessToken: tokens.accessToken,
          expiresIn: tokens.expiresIn,
        },
        message: 'تم تسجيل الدخول بنجاح',
      },
    });

    // Set HTTP-only cookie with refresh token
    response.cookies.set(SECURITY_CONFIG.session.cookieName, tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: SECURITY_CONFIG.session.cookieOptions.sameSite,
      path: '/',
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60, // 30 days or 24 hours
    });

    // Set CSRF token in cookie (accessible to JS)
    const csrfToken = generateSecureToken(64);
    response.cookies.set('_csrf', csrfToken, {
      httpOnly: false, // Need JS access
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 24 * 60 * 60,
    });
    response.headers.set('X-CSRF-Token', csrfToken);

    // Add security headers
    addSecurityHeaders(response);

    // Log login event (in production, use proper logging)
    console.log(`[AUTH] Successful login: ${sanitizedEmail} from ${clientIP}`);

    return response;

  } catch (error) {
    console.error('[AUTH] Login error:', error);
    
    return NextResponse.json(
      { success: false, error: 'حدث خطأ في الخادم. يرجى المحاولة مرة أخرى.' },
      { status: 500 }
    );
  }
}

/**
 * Helper function to record failed login attempts
 */
function recordFailedAttempt(email: string): void {
  const current = failedAttempts.get(email) || { count: 0 };
  current.count++;
  
  // Lock account after 5 failed attempts
  if (current.count >= 5) {
    current.lockUntil = Date.now() + (15 * 60 * 1000); // 15 minutes
    console.warn(`[AUTH] Account locked: ${email}`);
  }
  
  failedAttempts.set(email, current);
}

/**
 * Helper function to add security headers to response
 */
function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.delete('x-powered-by');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  return response;
}
