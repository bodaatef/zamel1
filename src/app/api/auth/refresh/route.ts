import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  extractRefreshToken,
  generateTokenPair,
  hashToken,
  verifyJWT,
} from '@/lib/auth/jwt';

function invalid() {
  const response = NextResponse.json({ success: false, error: 'Invalid or expired refresh token' }, { status: 401 });
  response.cookies.set(ACCESS_COOKIE, '', { path: '/', maxAge: 0 });
  response.cookies.set(REFRESH_COOKIE, '', { path: '/', maxAge: 0 });
  return response;
}

export async function POST(request: NextRequest) {
  try {
    const oldToken = extractRefreshToken(request);
    const payload = oldToken ? verifyJWT(oldToken, 'refresh') : null;
    if (!oldToken || !payload) return invalid();

    const session = await db.session.findFirst({
      where: {
        userId: payload.sub,
        refreshToken: hashToken(oldToken),
        isActive: true,
        revokedAt: null,
        refreshExpiresAt: { gt: new Date() },
      },
      select: { id: true, refreshExpiresAt: true },
    });
    if (!session?.refreshExpiresAt) return invalid();

    const user = await db.user.findFirst({
      where: { id: payload.sub, isActive: true, status: 'ACTIVE', deletedAt: null },
      select: { id: true, email: true, role: true },
    });
    if (!user) return invalid();

    const membership = payload.officeId
      ? await db.officeMember.findFirst({
          where: { userId: user.id, officeId: payload.officeId, status: 'ACTIVE', office: { isActive: true, deletedAt: null } },
          select: { officeId: true, role: true },
        })
      : null;
    if (payload.officeId && !membership) return invalid();
    const now = Date.now();
    const remainingRefreshSeconds = Math.floor((session.refreshExpiresAt.getTime() - now) / 1000);
    if (remainingRefreshSeconds < 60) return invalid();
    const tokens = generateTokenPair(
      user.id,
      user.email,
      membership?.role ?? user.role,
      membership?.officeId,
      remainingRefreshSeconds,
    );

    await db.session.update({
      where: { id: session.id },
      data: {
        token: hashToken(tokens.accessToken),
        refreshToken: hashToken(tokens.refreshToken),
        expiresAt: new Date(now + tokens.expiresIn * 1000),
        refreshExpiresAt: session.refreshExpiresAt,
      },
    });

    const response = NextResponse.json({ success: true, data: { expiresIn: tokens.expiresIn } });
    const secure = process.env.NODE_ENV === 'production';
    response.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
      httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: tokens.expiresIn,
    });
    response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
      httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: tokens.refreshExpiresIn,
    });
    return response;
  } catch (error) {
    console.error('[AUTH] Refresh error:', error);
    return invalid();
  }
}
