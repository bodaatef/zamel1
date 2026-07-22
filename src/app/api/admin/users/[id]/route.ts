import { UserStatus, Prisma } from '@prisma/client';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { apiOk, apiErr } from '@/lib/api-helpers';
import { Permission, hasPermission, isAdminRole } from '@/lib/auth/security';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);
    if (!ctx || !hasPermission(ctx.role, Permission.USER_MANAGE)) return apiErr('غير مصرح', 403);

    const user = await db.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        name: true,
        nameEn: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        isActive: true,
        emailVerified: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { officeMemberships: true, applications: true } },
      },
    });

    if (!user) return apiErr('المستخدم غير موجود', 404);

    return apiOk({ data: user });
  } catch (error) {
    console.error('[ADMIN USER] GET error:', error);
    return apiErr('تعذر تحميل بيانات المستخدم', 500);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);
    if (!ctx || !hasPermission(ctx.role, Permission.USER_MANAGE)) return apiErr('غير مصرح', 403);

    const targetUser = await db.user.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, role: true, status: true, isActive: true },
    });

    if (!targetUser) return apiErr('المستخدم غير موجود', 404);

    if (isAdminRole(targetUser.role)) {
      return apiErr('لا يمكن تعليق أو إيقاف حساب مدير منصة آخر', 403);
    }

    if (targetUser.id === ctx.userId) {
      return apiErr('لا يمكنك تعليق حسابك الخاص', 403);
    }

    const body = await request.json();
    const { status, isActive } = body as { status?: UserStatus; isActive?: boolean };

    if (status !== undefined && !Object.values(UserStatus).includes(status)) {
      return apiErr('حالة غير صالحة', 422);
    }

    const updateData: Prisma.UserUpdateInput = {};
    let notificationTitle = '';
    let notificationBody = '';
    let revokeSessions = false;

    if (status === UserStatus.SUSPENDED) {
      updateData.status = UserStatus.SUSPENDED;
      updateData.isActive = false;
      notificationTitle = 'تم تعليق الحساب';
      notificationBody = 'تم تعليق حسابك من قبل الإدارة. يرجى التواصل مع الدعم لمعرفة التفاصيل.';
      revokeSessions = true;
    } else if (status === UserStatus.ACTIVE && isActive === true) {
      updateData.status = UserStatus.ACTIVE;
      updateData.isActive = true;
      notificationTitle = 'تم تنشيط الحساب';
      notificationBody = 'تم تنشيط حسابك بنجاح. يمكنك الآن استخدام المنصة.';
    } else {
      if (status !== undefined) updateData.status = status;
      if (isActive !== undefined) updateData.isActive = isActive;
      notificationTitle = 'تم تحديث الحساب';
      notificationBody = 'تم تحديث حالة حسابك من قبل الإدارة.';
    }

    const result = await db.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id },
        data: updateData,
        select: { id: true, name: true, email: true, role: true, status: true, isActive: true },
      });

      if (revokeSessions) {
        await tx.session.updateMany({
          where: { userId: id, isActive: true },
          data: { isActive: false, revokedAt: new Date(), revokeReason: 'Admin suspension' },
        });
      }

      await tx.notification.create({
        data: {
          userId: id,
          type: 'SYSTEM_ANNOUNCEMENT',
          title: notificationTitle,
          body: notificationBody,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: ctx.userId,
          action: 'USER_STATUS_CHANGED',
          entityType: 'User',
          entityId: id,
          newValue: JSON.stringify({ status: updateData.status, isActive: updateData.isActive }),
        },
      });

      return updated;
    });

    return apiOk({ data: result });
  } catch (error) {
    console.error('[ADMIN USER] PATCH error:', error);
    return apiErr('حدث خطأ في تحديث المستخدم', 500);
  }
}
