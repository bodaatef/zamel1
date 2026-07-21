import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { hashActionToken } from '@/lib/auth/action-tokens';
import { apiErr, apiOk } from '@/lib/api-helpers';

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const token = body && typeof body === 'object' && typeof (body as Record<string, unknown>).token === 'string' ? String((body as Record<string, unknown>).token) : '';
    if (token.length < 20 || token.length > 200) return apiErr('رابط التحقق غير صالح', 422);
    const code = await db.verificationCode.findFirst({
      where: { type: 'EMAIL_VERIFY', code: hashActionToken(token), usedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true, userId: true },
    });
    if (!code) return apiErr('رابط التحقق غير صالح أو منتهي', 410);
    await db.$transaction([
      db.user.update({ where: { id: code.userId }, data: { emailVerified: true, emailVerifiedAt: new Date() } }),
      db.verificationCode.update({ where: { id: code.id }, data: { verifiedAt: new Date(), usedAt: new Date() } }),
      db.auditLog.create({ data: { userId: code.userId, action: 'EMAIL_VERIFIED', entityType: 'User', entityId: code.userId } }),
    ]);
    return apiOk({ message: 'تم تأكيد البريد الإلكتروني' });
  } catch (error) {
    console.error('[AUTH] Verify email confirm error:', error);
    return apiErr('تعذر تأكيد البريد', 500);
  }
}
