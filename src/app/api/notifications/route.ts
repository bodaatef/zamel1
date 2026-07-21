import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { apiErr, apiOk, apiPaginated, parsePagination } from '@/lib/api-helpers';

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const unreadOnly = searchParams.get('unread') === 'true';
    const where = { userId: ctx.userId, ...(unreadOnly ? { isRead: false } : {}) };
    const [items, total, unreadCount] = await Promise.all([
      db.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      db.notification.count({ where }),
      db.notification.count({ where: { userId: ctx.userId, isRead: false } }),
    ]);
    const response = apiPaginated(items, total, page, limit);
    response.headers.set('X-Unread-Count', String(unreadCount));
    return response;
  } catch (error) {
    console.error('[NOTIFICATIONS] GET error:', error);
    return apiErr('تعذر تحميل الإشعارات', 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const body: unknown = await request.json();
    const data = body && typeof body === 'object' ? body as Record<string, unknown> : {};
    if (data.all === true) {
      const result = await db.notification.updateMany({
        where: { userId: ctx.userId, isRead: false },
        data: { isRead: true, readAt: new Date() },
      });
      return apiOk({ updated: result.count });
    }
    if (typeof data.id !== 'string') return apiErr('معرف الإشعار مطلوب', 400);
    const result = await db.notification.updateMany({
      where: { id: data.id, userId: ctx.userId },
      data: { isRead: true, readAt: new Date() },
    });
    if (!result.count) return apiErr('الإشعار غير موجود', 404);
    return apiOk({ updated: 1 });
  } catch (error) {
    console.error('[NOTIFICATIONS] PATCH error:', error);
    return apiErr('تعذر تحديث الإشعار', 500);
  }
}
