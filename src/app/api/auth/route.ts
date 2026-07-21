import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { hashPassword, passwordByteLength, verifyPassword } from '@/lib/auth/password';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  REMEMBERED_REFRESH_TOKEN_TTL,
  REFRESH_TOKEN_TTL,
  clearAuthCookies,
  extractRefreshToken,
  extractToken,
  generateTokenPair,
  hashToken,
} from '@/lib/auth/jwt';
import { getClientIP, validateEmail } from '@/lib/auth/security';
import { isOfficeRole } from '@/lib/auth/security';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  getRateLimitHeaders,
} from '@/lib/auth/rate-limit';

const DUMMY_HASH = hashPassword('DummyPassword!123');

function jsonErr(error: string, status: number, headers?: Record<string, string>) {
  return NextResponse.json({ success: false, error }, { status, headers });
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return jsonErr('بيانات الطلب غير صحيحة', 400);
    const { email, password, rememberMe = false } = body as Record<string, unknown>;
    if (typeof email !== 'string' || typeof password !== 'string') {
      return jsonErr('البريد الإلكتروني وكلمة المرور مطلوبان', 400);
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!validateEmail(cleanEmail) || password.length < 8 || passwordByteLength(password) > 72) {
      return jsonErr('البريد الإلكتروني أو كلمة المرور غير صحيحة', 400);
    }

    const limiterKey = `${getClientIP(request)}:${cleanEmail}`;
    const limit = checkLoginRateLimit(limiterKey);
    if (!limit.allowed) return jsonErr('محاولات كثيرة. حاول لاحقاً.', 429, getRateLimitHeaders(limit));

    const user = await db.user.findUnique({
      where: { email: cleanEmail },
      select: {
        id: true,
        email: true,
        name: true,
        passwordHash: true,
        role: true,
        status: true,
        isActive: true,
        deletedAt: true,
        emailVerified: true,
        failedLoginAttempts: true,
        lockedUntil: true,
      },
    });

    if (!user) {
      await verifyPassword(password, await DUMMY_HASH);
      return jsonErr('البريد الإلكتروني أو كلمة المرور غير صحيحة', 401);
    }
    if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
      return jsonErr('الحساب مقفل مؤقتاً. حاول لاحقاً.', 423);
    }
    if (!user.isActive || user.status !== 'ACTIVE' || user.deletedAt) {
      return jsonErr('الحساب غير نشط. تواصل مع الدعم.', 403);
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      const attempts = user.failedLoginAttempts + 1;
      await db.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: attempts,
          lockedUntil: attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      return jsonErr('البريد الإلكتروني أو كلمة المرور غير صحيحة', 401);
    }

    const membership = isOfficeRole(user.role)
      ? await db.officeMember.findFirst({
          where: {
            userId: user.id,
            status: 'ACTIVE',
            office: { isActive: true, deletedAt: null },
          },
          orderBy: { createdAt: 'asc' },
          select: { officeId: true, role: true },
        })
      : null;
    const refreshTtl = rememberMe === true ? REMEMBERED_REFRESH_TOKEN_TTL : REFRESH_TOKEN_TTL;
    const effectiveRole = membership?.role ?? user.role;
    const tokens = generateTokenPair(user.id, user.email, effectiveRole, membership?.officeId, refreshTtl);
    const now = Date.now();

    await db.$transaction([
      db.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: 0,
          lockedUntil: null,
          lastLoginAt: new Date(now),
          lastLoginIp: getClientIP(request),
        },
      }),
      db.session.create({
        data: {
          userId: user.id,
          token: hashToken(tokens.accessToken),
          refreshToken: hashToken(tokens.refreshToken),
          ipAddress: getClientIP(request),
          userAgent: request.headers.get('user-agent')?.slice(0, 500) ?? null,
          expiresAt: new Date(now + tokens.expiresIn * 1000),
          refreshExpiresAt: new Date(now + tokens.refreshExpiresIn * 1000),
        },
      }),
    ]);
    clearLoginRateLimit(limiterKey);

    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: effectiveRole,
          baseRole: user.role,
          emailVerified: user.emailVerified,
        },
        officeId: membership?.officeId ?? null,
        expiresIn: tokens.expiresIn,
      },
    });
    const secure = process.env.NODE_ENV === 'production';
    response.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
      httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: tokens.expiresIn,
    });
    response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
      httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: tokens.refreshExpiresIn,
    });
    return response;
  } catch (error) {
    console.error('[AUTH] Login error:', error);
    return jsonErr('حدث خطأ في الخادم', 500);
  }
}

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return jsonErr('انتهت صلاحية الجلسة', 401);
    const user = await db.user.findUnique({
      where: { id: ctx.userId },
      select: { id: true, email: true, name: true, role: true, avatarUrl: true, status: true, emailVerified: true, createdAt: true, officeMemberships: { where: { status: 'ACTIVE', office: { isActive: true, deletedAt: null } }, select: { officeId: true, role: true, office: { select: { name: true } } } } },
    });
    return user
      ? NextResponse.json({ success: true, data: { user: { ...user, officeMemberships: undefined, baseRole: user.role, role: ctx.role }, officeId: ctx.officeId, officeContexts: user.officeMemberships } })
      : jsonErr('المستخدم غير موجود', 404);
  } catch (error) {
    console.error('[AUTH] Current user error:', error);
    return jsonErr('حدث خطأ في الخادم', 500);
  }
}

export async function DELETE(request: NextRequest) {
  const access = extractToken(request);
  const refresh = extractRefreshToken(request);
  const hashes = [access, refresh].filter((value): value is string => Boolean(value)).map(hashToken);
  if (hashes.length) {
    await db.session.updateMany({
      where: {
        isActive: true,
        OR: [{ token: { in: hashes } }, { refreshToken: { in: hashes } }],
      },
      data: { isActive: false, revokedAt: new Date(), revokeReason: 'logout' },
    }).catch(() => undefined);
  }
  const response = NextResponse.json({ success: true, message: 'تم تسجيل الخروج' });
  for (const value of clearAuthCookies()) response.headers.append('Set-Cookie', value);
  return response;
}
