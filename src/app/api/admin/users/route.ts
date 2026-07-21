import { UserRole, UserStatus, Prisma } from '@prisma/client';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { apiErr, apiPaginated, parsePagination } from '@/lib/api-helpers';
import { Permission, hasPermission } from '@/lib/auth/security';

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx || !hasPermission(ctx.role, Permission.USER_MANAGE)) return apiErr('غير مصرح', 403);
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const where: Prisma.UserWhereInput = { deletedAt: null };
    const query = searchParams.get('q')?.trim().slice(0, 120);
    if (query) where.OR = [
      { name: { contains: query, mode: 'insensitive' } },
      { email: { contains: query, mode: 'insensitive' } },
      { phone: { contains: query } },
    ];
    const role = searchParams.get('role');
    if (role && Object.values(UserRole).includes(role as UserRole)) where.role = role as UserRole;
    const status = searchParams.get('status');
    if (status && Object.values(UserStatus).includes(status as UserStatus)) where.status = status as UserStatus;
    const [items, total] = await Promise.all([
      db.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          isActive: true,
          emailVerified: true,
          lastLoginAt: true,
          createdAt: true,
          _count: { select: { applications: true, officeMemberships: true } },
        },
      }),
      db.user.count({ where }),
    ]);
    return apiPaginated(items, total, page, limit);
  } catch (error) {
    console.error('[ADMIN USERS] GET error:', error);
    return apiErr('تعذر تحميل المستخدمين', 500);
  }
}
