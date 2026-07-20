/**
 * POST /api/auth/refresh — Rotate refresh token and issue new access token
 *
 * Reads za_refresh cookie, verifies, rotates, returns new pair.
 */

import { NextRequest, NextResponse } from 'next/server';
import { extractRefreshToken, refreshTokens, generateTokenPair, verifyJWT } from '@/lib/auth/jwt';

function jsonErr(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

export async function POST(request: NextRequest) {
  try {
    const refreshToken = extractRefreshToken(request);
    if (!refreshToken) return jsonErr('No refresh token', 401);

    const tokens = refreshTokens(refreshToken);
    if (!tokens) return jsonErr('Invalid or expired refresh token', 401);

    const response = NextResponse.json({
      success: true,
      data: {
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
      },
    });

    const isProd = process.env.NODE_ENV === 'production';
    response.cookies.set('za_access', tokens.accessToken, {
      httpOnly: true, secure: isProd, sameSite: 'lax', path: '/', maxAge: tokens.expiresIn,
    });
    response.cookies.set('za_refresh', tokens.refreshToken, {
      httpOnly: true, secure: isProd, sameSite: 'lax', path: '/', maxAge: 7 * 24 * 60 * 60,
    });
    response.headers.set('X-Content-Type-Options', 'nosniff');

    return response;
  } catch (error) {
    console.error('[AUTH] Refresh error:', error);
    return jsonErr('حدث خطأ في الخادم', 500);
  }
}
