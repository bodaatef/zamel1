import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { apiErr, apiOk } from '@/lib/api-helpers';
import { isLawyerRole, isOfficeRole, Permission, hasPermission, sanitizeInput, validateEgyptianPhone, validateHttpUrl } from '@/lib/auth/security';

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const user = await db.user.findUnique({
      where: { id: ctx.userId },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        nameEn: true,
        avatarUrl: true,
        role: true,
        emailVerified: true,
        phoneVerified: true,
        lawyerProfile: {
          include: {
            governorate: { select: { id: true, name: true } },
            city: { select: { id: true, name: true } },
            barRecords: { orderBy: { createdAt: 'desc' } },
          },
        },
        officeMemberships: {
          where: { status: 'ACTIVE' },
          include: { office: true },
        },
      },
    });
    if (!user) return apiErr('المستخدم غير موجود', 404);
    return apiOk({ data: { ...user, activeOfficeId: ctx.officeId } });
  } catch (error) {
    console.error('[PROFILE] GET error:', error);
    return apiErr('تعذر تحميل الملف الشخصي', 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return apiErr('بيانات الطلب غير صحيحة', 400);
    const data = body as Record<string, unknown>;

    const name = typeof data.name === 'string' ? sanitizeInput(data.name) : undefined;
    const phone = data.phone === null || data.phone === '' ? null : typeof data.phone === 'string' ? data.phone.trim() : undefined;
    if (name !== undefined && (name.length < 2 || name.length > 100)) return apiErr('الاسم غير صالح', 422);
    if (typeof phone === 'string' && !validateEgyptianPhone(phone)) return apiErr('رقم الهاتف غير صالح', 422);
    for (const key of ['avatarUrl', 'linkedinUrl', 'websiteUrl'] as const) {
      const value = data[key];
      if (typeof value === 'string' && value.trim() && !validateHttpUrl(value.trim())) return apiErr(`${key} يجب أن يكون رابط HTTP أو HTTPS صالحاً`, 422);
    }

    const numericLawyerValues: Record<string, number | null> = {};
    if (isLawyerRole(ctx.role)) {
      for (const key of ['graduationYear', 'yearsOfExperience', 'expectedSalaryMin', 'expectedSalaryMax'] as const) {
        if (data[key] !== undefined) {
          const value = data[key] === null || data[key] === '' ? null : Number(data[key]);
          if (value !== null && (!Number.isInteger(value) || value < 0)) return apiErr(`${key} غير صالح`, 422);
          numericLawyerValues[key] = value;
        }
      }
      if (numericLawyerValues.graduationYear && (numericLawyerValues.graduationYear < 1950 || numericLawyerValues.graduationYear > new Date().getFullYear() + 1)) {
        return apiErr('سنة التخرج غير صالحة', 422);
      }
    }

    if (isOfficeRole(ctx.role) && (!ctx.officeId || !hasPermission(ctx.role, Permission.OFFICE_MANAGE))) {
      return apiErr('تعديل ملف المكتب متاح لمالك المكتب فقط', 403);
    }

    await db.$transaction(async (tx) => {
      if (isLawyerRole(ctx.role)) {
        const userData: Prisma.UserUpdateInput = {};
        if (name !== undefined) userData.name = name;
        if (phone !== undefined) userData.phone = phone;
        if (typeof data.nameEn === 'string') userData.nameEn = data.nameEn.trim().slice(0, 100) || null;
        if (typeof data.avatarUrl === 'string' || data.avatarUrl === null) userData.avatarUrl = data.avatarUrl ? String(data.avatarUrl).trim().slice(0, 1000) : null;
        if (Object.keys(userData).length) await tx.user.update({ where: { id: ctx.userId }, data: userData });
        const lawyerData: Prisma.LawyerProfileUpdateInput = {};
        for (const key of ['university', 'grade', 'bio', 'bioEn', 'linkedinUrl', 'employmentType', 'address'] as const) {
          if (data[key] !== undefined) (lawyerData as Record<string, unknown>)[key] = typeof data[key] === 'string' ? data[key].trim() || null : null;
        }
        for (const key of ['governorateId', 'cityId'] as const) {
          if (data[key] !== undefined) (lawyerData as Record<string, unknown>)[key] = typeof data[key] === 'string' ? data[key] || null : null;
        }
        for (const [key, value] of Object.entries(numericLawyerValues)) {
          (lawyerData as Record<string, unknown>)[key] = value;
        }
        if (typeof data.isAvailable === 'boolean') lawyerData.isAvailable = data.isAvailable;
        if (typeof data.canRelocate === 'boolean') lawyerData.canRelocate = data.canRelocate;
        if (phone !== undefined) lawyerData.phone = phone;
        if (name) {
          const parts = name.split(/\s+/).filter(Boolean);
          lawyerData.firstName = parts[0] ?? name;
          lawyerData.lastName = parts.slice(1).join(' ') || parts[0] || name;
        }
        if (Object.keys(lawyerData).length) {
          const profile = await tx.lawyerProfile.update({ where: { userId: ctx.userId }, data: lawyerData });
          const completionFields = [profile.firstName, profile.lastName, profile.phone, profile.email, profile.university, profile.bio, profile.governorateId, profile.cvUrl];
          const profileCompletion = Math.round((completionFields.filter(Boolean).length / completionFields.length) * 100);
          await tx.lawyerProfile.update({ where: { id: profile.id }, data: { profileCompletion } });
        }
      } else if (isOfficeRole(ctx.role) && ctx.officeId) {
        const officeData: Prisma.OfficeUpdateInput = {};
        for (const key of ['nameEn', 'description', 'descriptionEn', 'websiteUrl', 'generalAddress', 'teamSize'] as const) {
          if (data[key] !== undefined) (officeData as Record<string, unknown>)[key] = typeof data[key] === 'string' ? data[key].trim() || null : null;
        }
        if (name !== undefined) officeData.name = name;
        if (phone !== undefined) officeData.phone = phone;
        if (typeof data.governorateId === 'string' || data.governorateId === null) officeData.governorate = data.governorateId ? { connect: { id: data.governorateId } } : { disconnect: true };
        if (typeof data.cityId === 'string' || data.cityId === null) officeData.city = data.cityId ? { connect: { id: data.cityId } } : { disconnect: true };
        if (Object.keys(officeData).length) await tx.office.update({ where: { id: ctx.officeId }, data: officeData });
      }
    });

    return apiOk({ message: 'تم تحديث الملف الشخصي' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return apiErr('رقم الهاتف مستخدم بالفعل', 409);
    console.error('[PROFILE] PATCH error:', error);
    return apiErr('تعذر تحديث الملف الشخصي', 500);
  }
}
