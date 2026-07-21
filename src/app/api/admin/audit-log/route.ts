import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { apiErr, apiPaginated, parsePagination } from '@/lib/api-helpers';
import { Permission, hasPermission } from '@/lib/auth/security';

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx || !hasPermission(ctx.role, Permission.PLATFORM_ANALYTICS)) return apiErr('غير مصرح', 403);
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const where: Prisma.AuditLogWhereInput = {};
    const action = searchParams.get('action')?.trim().slice(0, 100);
    const entityType = searchParams.get('entityType')?.trim().slice(0, 100);
    if (action) where.action = { contains: action, mode: 'insensitive' };
    if (entityType) where.entityType = entityType;
    const [items, total] = await Promise.all([
      db.auditLog.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit, include: { user: { select: { id: true, name: true, email: true } } } }),
      db.auditLog.count({ where }),
    ]);
    return apiPaginated(items, total, page, limit);
  } catch (error) {
    console.error('[AUDIT] GET error:', error);
    return apiErr('تعذر تحميل سجل التدقيق', 500);
  }
}
