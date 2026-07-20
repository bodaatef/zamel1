/**
 * POST /api/auth/register — Register a new user
 *
 * Accepts: name, email, password, role (LAW_STUDENT | LAW_GRADUATE | TRAINEE_LAWYER | REGISTERED_LAWYER)
 * Creates user with PENDING_VERIFICATION status
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth/password';
import { sanitizeInput, validateEmail, validatePassword, generateSecureToken } from '@/lib/auth/security';
import { generateTokenPair } from '@/lib/auth/jwt';

const ALLOWED_REGISTRATION_ROLES = ['LAW_STUDENT', 'LAW_GRADUATE', 'TRAINEE_LAWYER', 'REGISTERED_LAWYER'];

function jsonErr(error: string, status: number) {
  return NextResponse.json({ success: false, error }, { status });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, role } = body;

    // Validate required fields
    if (!name || !email || !password) {
      return jsonErr('الاسم والبريد الإلكتروني وكلمة المرور مطلوبة', 400);
    }

    const cleanName = sanitizeInput(String(name).trim());
    const cleanEmail = sanitizeInput(String(email).trim().toLowerCase());
    const requestedRole = role && ALLOWED_REGISTRATION_ROLES.includes(role) ? role : 'LAW_STUDENT';

    if (!validateEmail(cleanEmail)) {
      return jsonErr('صيغة البريد الإلكتروني غير صحيحة', 400);
    }

    if (cleanName.length < 2 || cleanName.length > 100) {
      return jsonErr('الاسم يجب أن يكون بين 2 و 100 حرف', 400);
    }

    const pwValidation = validatePassword(String(password));
    if (!pwValidation.isValid) {
      return jsonErr(pwValidation.errors[0], 400);
    }

    // Check for existing email
    const existing = await db.user.findUnique({ where: { email: cleanEmail }, select: { id: true } });
    if (existing) {
      return jsonErr('البريد الإلكتروني مستخدم بالفعل', 409);
    }

    // Hash password and create user
    const passwordHash = await hashPassword(String(password));

    const user = await db.user.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        role: requestedRole,
        status: 'ACTIVE',
        emailVerified: false,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        emailVerified: true,
        createdAt: true,
      },
    });

    // Generate tokens (user is auto-logged in after registration)
    const tokens = generateTokenPair(user.id, user.email, user.role);

    const response = NextResponse.json({
      success: true,
      data: {
        user,
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
        message: 'تم إنشاء الحساب بنجاح',
      },
    }, { status: 201 });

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
    console.error('[AUTH] Register error:', error);
    return jsonErr('حدث خطأ في الخادم', 500);
  }
}
