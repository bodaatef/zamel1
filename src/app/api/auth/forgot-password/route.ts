import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ success: true, message: 'تم الإرسال' });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await db.user.findUnique({
      where: { email: cleanEmail },
      select: { id: true },
    });

    if (user) {
      const token = crypto.randomUUID();
      const expires = new Date(Date.now() + 60 * 60 * 1000);
      await db.verificationCode.upsert({
        where: { userId_type: { userId: user.id, type: 'PASSWORD_RESET' } },
        update: { code: token, expiresAt: expires, attempts: 0, verifiedAt: null, usedAt: null },
        create: { userId: user.id, code: token, type: 'PASSWORD_RESET', expiresAt: expires },
      });
    }

    return NextResponse.json({
      success: true,
      message: 'إذا كان البريد الإلكتروني مسجلاً، فسوف تتلقى تعليمات إعادة التعيين.',
    });
  } catch (error) {
    console.error('[AUTH] Forgot password error:', error);
    return NextResponse.json({ success: true, message: 'تم الإرسال' });
  }
}
