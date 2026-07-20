/**
 * POST /api/auth/login — Email + password login
 * GET  /api/auth       — Get current user from access token
 * DELETE /api/auth     — Logout (clear cookies)
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyPassword } from '@/lib/auth/password';
import {
  generateTokenPair,
  verifyJWT,
  extractToken,
  clearAuthCookies,
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  refreshTokens,
} from '@/lib/auth/jwt';
import { sanitizeInput, validateEmail, getClientIP } from '@/lib/auth/security';

// ==================== HELPERS ====================

function jsonOk(data: Record<string, unknown>, status = 200) {
  const res = NextResponse.json({ success: true, ...data }, { status });
  res.headers.set('X-Content-Type-Options', 'nosniff');
  return res;
}

function jsonErr(error: string, status: number) {
  const res = NextResponse.json({ success: false, error }, { status });
  res.headers.set('X-Content-Type-Options', 'nosniff');
  return res;
}

// ==================== POST (Login) ====================

export async function POST(request: NextRequest) {
  try {
    const { email, password, rememberMe = false } = await request.json();

    if (!email || !password) {
      return jsonErr('البريد الإلكتروني وكلمة المرور مطلوبان', 400);
    }

    const cleanEmail = sanitizeInput(email.trim().toLowerCase());
    if (!validateEmail(cleanEmail)) {
      return jsonErr('صيغة البريد الإلكتروني غير صحيحة', 400);
    }

    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return jsonErr('كلمة المرور غير صحيحة', 400);
    }

    // Look up user
    const user = await db.user.findUnique({
      where: { email: cleanEmail },
      select: {
        id: true,
        email: true,
        name: true,
        passwordHash: true,
        role: true,
        isActive: true,
        emailVerified: true,
        failedLoginAttempts: true,
        lockedUntil: true,
      },
    });

    if (!user || !user.passwordHash) {
      // Constant-time: hash a dummy password to prevent timing attacks
      await verifyPassword('dummy_password_to_prevent_timing_leak', '$2a$12$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx');
      return jsonErr('البريد الإلكتروني أو كلمة المرور غير صحيحة', 401);
    }

    // Account lockout check
    if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
      const remaining = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      return jsonErr(`الحساب مقفل مؤقتاً. يرجى المحاولة بعد ${remaining} دقيقة.`, 423);
    }

    if (!user.isActive) {
      return jsonErr('الحساب غير نشط. يرجى التواصل مع الدعم الفني.', 403);
    }

    // Password check
    const valid = await verifyPassword(password, user.passwordHash);

    if (!valid) {
      const attempts = (user.failedLoginAttempts ?? 0) + 1;
      const shouldLock = attempts >= 5;

      await db.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: attempts,
          ...(shouldLock ? { lockedUntil: new Date(Date.now() + 15 * 60 * 1000) } : {}),
        },
      });

      if (shouldLock) {
        return jsonErr('تم قفل الحساب بسبب محاولات فاشلة متعددة.', 423);
      }

      return jsonErr('البريد الإلكتروني أو كلمة المرور غير صحيحة', 401);
    }

    // Get first office membership for office context (if any)
    const membership = await db.officeMember.findFirst({
      where: { userId: user.id },
      select: { officeId: true },
    });

    // Successful login
    await db.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
        lastLoginIp: getClientIP(request),
      },
    });

    // Create session record
    const sessionId = crypto.randomUUID();
    await db.session.create({
      data: {
        userId: user.id,
        token: '', // access token stored in cookie, session row for tracking
        ipAddress: getClientIP(request),
        userAgent: request.headers.get('user-agent')?.slice(0, 500) ?? null,
        expiresAt: new Date(Date.now() + (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000),
      },
    });

    const tokens = generateTokenPair(
      user.id,
      user.email,
      user.role,
      membership?.officeId,
    );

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
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
      },
    });

    // Set cookies
    const isProd = process.env.NODE_ENV === 'production';
    const cookieFlags = `${isProd ? 'Secure; ' : ''}SameSite=Lax; HttpOnly; Path=/`;

    response.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: tokens.expiresIn,
    });

    response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60,
    });

    response.headers.set('X-Content-Type-Options', 'nosniff');
    return response;
  } catch (error) {
    console.error('[AUTH] Login error:', error);
    return jsonErr('حدث خطأ في الخادم', 500);
  }
}

// ==================== GET (Current User) ====================

export async function GET(request: NextRequest) {
  try {
    const token = extractToken(request);
    if (!token) return jsonErr('غير مصدق', 401);

    const payload = verifyJWT(token);
    if (!payload) return jsonErr('انتهت صلاحية الجلسة', 401);

    const user = await db.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        status: true,
        emailVerified: true,
        createdAt: true,
      },
    });

    if (!user) return jsonErr('المستخدم غير موجود', 404);

    return jsonOk({ data: { user, officeId: payload.officeId ?? null } });
  } catch (error) {
    console.error('[AUTH] Get user error:', error);
    return jsonErr('حدث خطأ في الخادم', 500);
  }
}

// ==================== DELETE (Logout) ====================

export async function DELETE(request: NextRequest) {
  const response = NextResponse.json({ success: true, message: 'تم تسجيل الخروج' });

  const isProd = process.env.NODE_ENV === 'production';
  response.cookies.set(ACCESS_COOKIE, '', {
    httpOnly: true, secure: isProd, sameSite: 'lax', path: '/', maxAge: 0,
  });
  response.cookies.set(REFRESH_COOKIE, '', {
    httpOnly: true, secure: isProd, sameSite: 'lax', path: '/', maxAge: 0,
  });

  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
}
