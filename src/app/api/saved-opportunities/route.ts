import { Prisma } from '@prisma/client';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { apiErr, apiOk, apiPaginated, OPPORTUNITY_PUBLIC_INCLUDE, parsePagination } from '@/lib/api-helpers';
import { isLawyerRole } from '@/lib/auth/security';

async function profileId(userId: string): Promise<string | null> {
  return (await db.lawyerProfile.findUnique({ where: { userId }, select: { id: true } }))?.id ?? null;
}

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx || !isLawyerRole(ctx.role)) return apiErr('غير مصرح', 403);
    const id = await profileId(ctx.userId);
    if (!id) return apiErr('الملف المهني غير موجود', 409);
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const [items, total] = await Promise.all([
      db.savedOpportunity.findMany({
        where: { lawyerProfileId: id, opportunity: { deletedAt: null } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: { id: true, createdAt: true, opportunity: { include: OPPORTUNITY_PUBLIC_INCLUDE } },
      }),
      db.savedOpportunity.count({ where: { lawyerProfileId: id, opportunity: { deletedAt: null } } }),
    ]);
    return apiPaginated(items, total, page, limit);
  } catch (error) {
    console.error('[SAVED] GET error:', error);
    return apiErr('تعذر تحميل المحفوظات', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx || !isLawyerRole(ctx.role)) return apiErr('غير مصرح', 403);
    const id = await profileId(ctx.userId);
    if (!id) return apiErr('الملف المهني غير موجود', 409);
    const body: unknown = await request.json();
    const opportunityId = body && typeof body === 'object' && typeof (body as Record<string, unknown>).opportunityId === 'string'
      ? String((body as Record<string, unknown>).opportunityId)
      : '';
    if (!opportunityId) return apiErr('معرف الفرصة مطلوب', 400);
    const exists = await db.opportunity.findFirst({ where: { id: opportunityId, status: 'PUBLISHED', deletedAt: null }, select: { id: true } });
    if (!exists) return apiErr('الفرصة غير متاحة', 404);
    const saved = await db.$transaction(async (tx) => {
      const value = await tx.savedOpportunity.create({
        data: { opportunityId, lawyerProfileId: id, userId: ctx.userId },
        select: { id: true, createdAt: true },
      });
      await tx.opportunity.update({ where: { id: opportunityId }, data: { savesCount: { increment: 1 } } });
      return value;
    });
    return apiOk({ data: saved, message: 'تم حفظ الفرصة' }, 201);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return apiErr('الفرصة محفوظة بالفعل', 409);
    }
    console.error('[SAVED] POST error:', error);
    return apiErr('تعذر حفظ الفرصة', 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx || !isLawyerRole(ctx.role)) return apiErr('غير مصرح', 403);
    const id = await profileId(ctx.userId);
    if (!id) return apiErr('الملف المهني غير موجود', 409);
    const opportunityId = new URL(request.url).searchParams.get('opportunityId');
    if (!opportunityId) return apiErr('معرف الفرصة مطلوب', 400);
    const deleted = await db.$transaction(async (tx) => {
      const result = await tx.savedOpportunity.deleteMany({ where: { lawyerProfileId: id, opportunityId } });
      if (result.count) {
        await tx.opportunity.updateMany({
          where: { id: opportunityId, savesCount: { gt: 0 } },
          data: { savesCount: { decrement: 1 } },
        });
      }
      return result.count;
    });
    return apiOk({ removed: deleted, message: deleted ? 'تمت إزالة الفرصة من المحفوظات' : 'الفرصة غير محفوظة' });
  } catch (error) {
    console.error('[SAVED] DELETE error:', error);
    return apiErr('تعذر إزالة الفرصة', 500);
  }
}
