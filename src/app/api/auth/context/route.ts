import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { ACCESS_COOKIE, REFRESH_COOKIE, extractToken, generateTokenPair, hashToken } from '@/lib/auth/jwt';
import { apiErr } from '@/lib/api-helpers';
import { isOfficeRole } from '@/lib/auth/security';

export async function POST(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    const accessToken = extractToken(request);
    if (!ctx || !accessToken) return apiErr('غير مصدق', 401);
    const body: unknown = await request.json();
    const requestedOfficeId = body && typeof body === 'object' && typeof (body as Record<string, unknown>).officeId === 'string'
      ? String((body as Record<string, unknown>).officeId)
      : null;
    const user = await db.user.findUnique({ where: { id: ctx.userId }, select: { id: true, email: true, role: true } });
    if (!user) return apiErr('المستخدم غير موجود', 404);

    let officeId: string | undefined;
    let effectiveRole = user.role;
    if (requestedOfficeId) {
      const membership = await db.officeMember.findFirst({
        where: { userId: user.id, officeId: requestedOfficeId, status: 'ACTIVE', office: { isActive: true, deletedAt: null } },
        select: { officeId: true, role: true },
      });
      if (!membership) return apiErr('عضوية المكتب غير صالحة', 403);
      officeId = membership.officeId;
      effectiveRole = membership.role;
    } else if (isOfficeRole(user.role)) {
      const membership = await db.officeMember.findFirst({
        where: { userId: user.id, status: 'ACTIVE', office: { isActive: true, deletedAt: null } },
        orderBy: { createdAt: 'asc' }, select: { officeId: true, role: true },
      });
      if (!membership) return apiErr('حساب المكتب غير مرتبط بعضوية نشطة', 409);
      officeId = membership.officeId;
      effectiveRole = membership.role;
    }

    const session = await db.session.findFirst({
      where: { userId: user.id, token: hashToken(accessToken), isActive: true, revokedAt: null },
      select: { id: true, refreshExpiresAt: true },
    });
    if (!session) return apiErr('الجلسة غير صالحة', 401);
    const refreshSeconds = session.refreshExpiresAt
      ? Math.max(60, Math.floor((session.refreshExpiresAt.getTime() - Date.now()) / 1000))
      : 7 * 24 * 60 * 60;
    const tokens = generateTokenPair(user.id, user.email, effectiveRole, officeId, refreshSeconds);
    await db.session.update({
      where: { id: session.id },
      data: {
        token: hashToken(tokens.accessToken), refreshToken: hashToken(tokens.refreshToken),
        expiresAt: new Date(Date.now() + tokens.expiresIn * 1000),
        refreshExpiresAt: session.refreshExpiresAt,
      },
    });
    const secure = process.env.NODE_ENV === 'production';
    const response = NextResponse.json({ success: true, data: { role: effectiveRole, officeId: officeId ?? null } });
    response.cookies.set(ACCESS_COOKIE, tokens.accessToken, { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: tokens.expiresIn });
    response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: tokens.refreshExpiresIn });
    return response;
  } catch (error) {
    console.error('[AUTH] Context switch error:', error);
    return apiErr('تعذر تغيير سياق الحساب', 500);
  }
}
