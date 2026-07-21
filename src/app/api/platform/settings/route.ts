import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { apiErr, apiOk } from '@/lib/api-helpers';
import { Permission, hasPermission } from '@/lib/auth/security';
import { invalidateModeCache } from '@/lib/platform-mode';
import { isEmailConfigured } from '@/lib/email';

const EDITABLE_KEYS = new Set([
  'PLATFORM_MODE',
  'MAINTENANCE_MESSAGE',
  'ENABLE_REGISTRATION',
  'REQUIRE_EMAIL_VERIFICATION',
]);

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx || !hasPermission(ctx.role, Permission.PLATFORM_SETTINGS)) return apiErr('غير مصرح', 403);
    const settings = await db.platformSetting.findMany({
      where: { key: { in: [...EDITABLE_KEYS] } },
      orderBy: { key: 'asc' },
      select: { key: true, value: true, description: true, category: true, updatedAt: true },
    });
    return apiOk({ data: settings });
  } catch (error) {
    console.error('[SETTINGS] GET error:', error);
    return apiErr('تعذر تحميل الإعدادات', 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx || !hasPermission(ctx.role, Permission.PLATFORM_SETTINGS)) return apiErr('غير مصرح', 403);
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return apiErr('بيانات الطلب غير صحيحة', 400);
    const input = body as Record<string, unknown>;
    const key = typeof input.key === 'string' ? input.key : '';
    const value = typeof input.value === 'string' ? input.value.trim() : '';
    if (!EDITABLE_KEYS.has(key)) return apiErr('الإعداد غير قابل للتعديل', 422);
    if (key === 'PLATFORM_MODE' && !['WAITLIST', 'CLOSED_BETA', 'LIVE'].includes(value)) return apiErr('وضع المنصة غير صالح', 422);
    if (['ENABLE_REGISTRATION', 'REQUIRE_EMAIL_VERIFICATION'].includes(key) && !['true', 'false'].includes(value)) return apiErr('القيمة يجب أن تكون true أو false', 422);
    if (key === 'REQUIRE_EMAIL_VERIFICATION' && value === 'true' && !isEmailConfigured()) return apiErr('يجب إعداد SMTP قبل إلزام المستخدمين بتأكيد البريد', 409);
    if (value.length > 5000) return apiErr('القيمة طويلة جداً', 422);

    const before = await db.platformSetting.findUnique({ where: { key }, select: { value: true } });
    const setting = await db.$transaction(async (tx) => {
      const updated = await tx.platformSetting.upsert({
        where: { key },
        update: { value, updatedBy: ctx.userId },
        create: { key, value, updatedBy: ctx.userId, category: 'GENERAL' },
      });
      await tx.auditLog.create({
        data: {
          userId: ctx.userId,
          action: 'PLATFORM_SETTING_UPDATE',
          entityType: 'PlatformSetting',
          entityId: updated.id,
          oldValue: JSON.stringify({ value: before?.value ?? null }),
          newValue: JSON.stringify({ value }),
        },
      });
      return updated;
    });
    if (key === 'PLATFORM_MODE') invalidateModeCache();
    return apiOk({ data: setting, message: 'تم تحديث الإعداد' });
  } catch (error) {
    console.error('[SETTINGS] PATCH error:', error);
    return apiErr('تعذر تحديث الإعداد', 500);
  }
}
