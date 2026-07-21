import { randomBytes } from 'crypto';
import { Prisma, UserRole } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth/password';
import { issueActionToken } from '@/lib/auth/action-tokens';
import { appUrl, escapeHtml, sendEmail } from '@/lib/email';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  generateTokenPair,
  hashToken,
} from '@/lib/auth/jwt';
import {
  getClientIP,
  sanitizeInput,
  validateEgyptianPhone,
  validateEmail,
  validatePassword,
} from '@/lib/auth/security';

const LAWYER_ROLES = new Set<UserRole>([
  UserRole.LAW_STUDENT,
  UserRole.LAW_GRADUATE,
  UserRole.TRAINEE_LAWYER,
  UserRole.REGISTERED_LAWYER,
]);

function jsonErr(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}
function officeSlug(name: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'office';
  return `${base}-${randomBytes(4).toString('hex')}`;
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return jsonErr('بيانات الطلب غير صحيحة', 400);
    const data = body as Record<string, unknown>;
    const name = typeof data.name === 'string' ? sanitizeInput(data.name) : '';
    const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
    const password = typeof data.password === 'string' ? data.password : '';
    const phone = typeof data.phone === 'string' && data.phone.trim() ? data.phone.trim() : null;
    const userType = data.userType === 'office' ? 'office' : 'lawyer';
    if (!name || !email || !password || data.acceptedTerms !== true) {
      return jsonErr('الاسم والبريد وكلمة المرور والموافقة على الشروط مطلوبة', 400);
    }
    if (name.length < 2 || name.length > 100 || !validateEmail(email)) return jsonErr('الاسم أو البريد غير صحيح', 400);
    if (phone && !validateEgyptianPhone(phone)) return jsonErr('رقم الهاتف غير صحيح', 400);
    const passwordResult = validatePassword(password);
    if (!passwordResult.isValid) return jsonErr(passwordResult.errors[0], 400);

    const [registrationSetting, verificationSetting] = await Promise.all([
      db.platformSetting.findFirst({ where: { key: { in: ['ENABLE_REGISTRATION', 'enable_registration'] } }, select: { value: true } }),
      db.platformSetting.findFirst({ where: { key: { in: ['REQUIRE_EMAIL_VERIFICATION', 'require_email_verification'] } }, select: { value: true } }),
    ]);
    if (registrationSetting?.value === 'false') return jsonErr('التسجيل مغلق مؤقتاً', 403);

    let role: UserRole = UserRole.LAW_STUDENT;
    if (userType === 'office') role = UserRole.OFFICE_OWNER;
    else if (typeof data.role === 'string' && LAWYER_ROLES.has(data.role as UserRole)) role = data.role as UserRole;

    const passwordHash = await hashPassword(password);
    const result = await db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          phone,
          passwordHash,
          role,
          status: 'ACTIVE',
          isActive: true,
          emailVerified: verificationSetting?.value !== 'true',
          emailVerifiedAt: verificationSetting?.value === 'true' ? null : new Date(),
        },
        select: { id: true, email: true, name: true, role: true, emailVerified: true, createdAt: true },
      });

      let officeId: string | undefined;
      if (userType === 'office') {
        const office = await tx.office.create({
          data: { name, slug: officeSlug(name), email, phone },
          select: { id: true },
        });
        officeId = office.id;
        await tx.officeMember.create({
          data: { officeId, userId: user.id, role: UserRole.OFFICE_OWNER, status: 'ACTIVE' },
        });
        const freePlan = await tx.plan.findFirst({ where: { nameEn: 'Free', isActive: true }, select: { id: true } });
        if (!freePlan) throw new Error('FREE_PLAN_NOT_CONFIGURED');
        await tx.subscription.create({
          data: { officeId, planId: freePlan.id, status: 'ACTIVE', startDate: new Date() },
        });
      } else {
        const parts = name.split(/\s+/).filter(Boolean);
        await tx.lawyerProfile.create({
          data: {
            userId: user.id,
            firstName: parts[0] ?? name,
            lastName: parts.slice(1).join(' ') || parts[0] || name,
            phone,
            email,
          },
        });
      }

      await tx.consentRecord.createMany({
        data: [
          { userId: user.id, consentType: 'TERMS', consented: true, version: '1.0', ipAddress: getClientIP(request) },
          { userId: user.id, consentType: 'PRIVACY', consented: true, version: '1.0', ipAddress: getClientIP(request) },
        ],
      });

      const tokens = generateTokenPair(user.id, user.email, user.role, officeId);
      const now = Date.now();
      await tx.session.create({
        data: {
          userId: user.id,
          token: hashToken(tokens.accessToken),
          refreshToken: hashToken(tokens.refreshToken),
          ipAddress: getClientIP(request),
          userAgent: request.headers.get('user-agent')?.slice(0, 500) ?? null,
          expiresAt: new Date(now + tokens.expiresIn * 1000),
          refreshExpiresAt: new Date(now + tokens.refreshExpiresIn * 1000),
        },
      });
      return { user, officeId: officeId ?? null, tokens };
    });

    let verificationEmailSent = false;
    if (verificationSetting?.value === 'true') {
      const { token } = await issueActionToken(result.user.id, 'EMAIL_VERIFY', 60);
      const verificationUrl = `${appUrl()}/auth/verify-email?token=${encodeURIComponent(token)}`;
      verificationEmailSent = await sendEmail({
        to: result.user.email,
        subject: 'تأكيد البريد الإلكتروني في زميل',
        text: `أكد بريدك الإلكتروني من الرابط: ${verificationUrl}`,
        html: `<p>مرحباً ${escapeHtml(result.user.name)}</p><p><a href="${escapeHtml(verificationUrl)}">تأكيد البريد الإلكتروني</a></p><p>ينتهي الرابط خلال ساعة.</p>`,
      }).catch(() => false);
    }

    const response = NextResponse.json({
      success: true,
      data: {
        user: result.user,
        officeId: result.officeId,
        expiresIn: result.tokens.expiresIn,
        emailVerificationRequired: verificationSetting?.value === 'true',
        verificationEmailSent,
      },
    }, { status: 201 });
    const secure = process.env.NODE_ENV === 'production';
    response.cookies.set(ACCESS_COOKIE, result.tokens.accessToken, {
      httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: result.tokens.expiresIn,
    });
    response.cookies.set(REFRESH_COOKIE, result.tokens.refreshToken, {
      httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: result.tokens.refreshExpiresIn,
    });
    return response;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return jsonErr('البريد الإلكتروني أو رقم الهاتف مستخدم بالفعل', 409);
    }
    if (error instanceof Error && error.message === 'FREE_PLAN_NOT_CONFIGURED') return jsonErr('إعداد الخطة المجانية غير مكتمل. شغّل بيانات التأسيس أولاً', 503);
    console.error('[AUTH] Registration error:', error);
    return jsonErr('حدث خطأ في إنشاء الحساب', 500);
  }
}
