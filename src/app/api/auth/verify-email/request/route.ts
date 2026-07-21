import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { issueActionToken } from '@/lib/auth/action-tokens';
import { apiErr, apiOk } from '@/lib/api-helpers';
import { appUrl, isEmailConfigured, sendEmail } from '@/lib/email';
import { checkRateLimit, getRateLimitHeaders } from '@/lib/auth/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const limit = checkRateLimit(`verify-email:${ctx.userId}`, { windowMs: 15 * 60_000, maxRequests: 3 });
    if (!limit.allowed) {
      const response = apiErr('تم إرسال طلبات كثيرة. حاول لاحقاً.', 429);
      for (const [key, value] of Object.entries(getRateLimitHeaders(limit))) response.headers.set(key, value);
      return response;
    }
    const user = await db.user.findUnique({ where: { id: ctx.userId }, select: { email: true, name: true, emailVerified: true } });
    if (!user) return apiErr('المستخدم غير موجود', 404);
    if (user.emailVerified) return apiOk({ message: 'البريد موثق بالفعل' });
    const { token } = await issueActionToken(ctx.userId, 'EMAIL_VERIFY', 60);
    const url = `${appUrl()}/auth/verify-email?token=${encodeURIComponent(token)}`;
    const delivered = await sendEmail({
      to: user.email,
      subject: 'تأكيد البريد الإلكتروني في زميل',
      text: `مرحباً ${user.name}، أكد بريدك من الرابط: ${url}`,
      html: `<p>مرحباً ${escapeHtml(user.name)}</p><p>اضغط لتأكيد بريدك الإلكتروني:</p><p><a href="${url}">تأكيد البريد</a></p><p>ينتهي الرابط خلال ساعة.</p>`,
    }).catch(() => false);
    return apiOk({ data: { delivered, configured: isEmailConfigured(), ...(process.env.NODE_ENV !== 'production' ? { debugToken: token } : {}) }, message: delivered ? 'تم إرسال رابط التحقق' : 'تم إنشاء رابط التحقق لكن خدمة البريد غير مهيأة' });
  } catch (error) {
    console.error('[AUTH] Verify email request error:', error);
    return apiErr('تعذر إرسال رابط التحقق', 500);
  }
}
function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (char) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[char] ?? char)); }
