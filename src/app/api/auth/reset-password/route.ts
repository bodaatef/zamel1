import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { hashActionToken } from '@/lib/auth/action-tokens';
import { hashPassword } from '@/lib/auth/password';
import { validatePassword } from '@/lib/auth/security';
import { apiErr, apiOk } from '@/lib/api-helpers';

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return apiErr('بيانات الطلب غير صحيحة', 400);
    const input = body as Record<string, unknown>;
    const token = typeof input.token === 'string' ? input.token : '';
    const password = typeof input.password === 'string' ? input.password : '';
    const validation = validatePassword(password);
    if (token.length < 20 || token.length > 200 || !validation.isValid) return apiErr(validation.errors[0] ?? 'الرابط غير صالح', 422);
    const code = await db.verificationCode.findFirst({ where: { type: 'PASSWORD_RESET', code: hashActionToken(token), usedAt: null, expiresAt: { gt: new Date() } }, select: { id: true, userId: true } });
    if (!code) return apiErr('رابط إعادة التعيين غير صالح أو منتهي', 410);
    const passwordHash = await hashPassword(password);
    await db.$transaction([
      db.user.update({ where: { id: code.userId }, data: { passwordHash, failedLoginAttempts: 0, lockedUntil: null } }),
      db.verificationCode.update({ where: { id: code.id }, data: { usedAt: new Date(), verifiedAt: new Date() } }),
      db.session.updateMany({ where: { userId: code.userId, isActive: true }, data: { isActive: false, revokedAt: new Date(), revokeReason: 'PASSWORD_RESET' } }),
      db.auditLog.create({ data: { userId: code.userId, action: 'PASSWORD_RESET', entityType: 'User', entityId: code.userId } }),
    ]);
    return apiOk({ message: 'تم تغيير كلمة المرور. سجل الدخول من جديد.' });
  } catch (error) {
    console.error('[AUTH] Reset password error:', error);
    return apiErr('تعذر إعادة تعيين كلمة المرور', 500);
  }
}
