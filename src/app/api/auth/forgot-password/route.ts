import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { issueActionToken } from '@/lib/auth/action-tokens';
import { apiOk } from '@/lib/api-helpers';
import { appUrl, escapeHtml, sendEmail } from '@/lib/email';
import { getClientIP, validateEmail } from '@/lib/auth/security';
import { checkRateLimit } from '@/lib/auth/rate-limit';

export async function POST(request: NextRequest) {
  const generic = () => apiOk({ message: 'إذا كان البريد مسجلاً فسيصلك رابط إعادة التعيين' });
  try {
    const body: unknown = await request.json();
    const email = body && typeof body === 'object' && typeof (body as Record<string, unknown>).email === 'string' ? String((body as Record<string, unknown>).email).trim().toLowerCase() : '';
    if (!validateEmail(email)) return generic();
    const limit = checkRateLimit(`forgot:${getClientIP(request)}:${email}`, { windowMs: 15 * 60_000, maxRequests: 3 });
    if (!limit.allowed) return generic();
    const user = await db.user.findFirst({ where: { email, isActive: true, deletedAt: null }, select: { id: true, name: true, email: true } });
    if (!user) return generic();
    const { token } = await issueActionToken(user.id, 'PASSWORD_RESET', 30);
    const url = `${appUrl()}/auth/reset-password?token=${encodeURIComponent(token)}`;
    await sendEmail({ to: user.email, subject: 'إعادة تعيين كلمة مرور زميل', text: `رابط إعادة التعيين: ${url}`, html: `<p>مرحباً ${escapeHtml(user.name)}</p><p><a href="${escapeHtml(url)}">إعادة تعيين كلمة المرور</a></p><p>ينتهي الرابط خلال 30 دقيقة.</p>` }).catch(() => false);
    return process.env.NODE_ENV !== 'production' ? apiOk({ data: { debugToken: token }, message: genericMessage() }) : generic();
  } catch (error) {
    console.error('[AUTH] Forgot password error:', error);
    return generic();
  }
}
function genericMessage() { return 'إذا كان البريد مسجلاً فسيصلك رابط إعادة التعيين'; }
