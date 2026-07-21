import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { db } from '@/lib/db';
import { getRequestContext, verifyOfficeMembership } from '@/lib/auth/context';
import { apiErr, apiPaginated, parsePagination } from '@/lib/api-helpers';
import { isOfficeRole } from '@/lib/auth/security';
import { entitlementEnabled, getOfficeEntitlements } from '@/lib/entitlements';
import { platformModeGuard } from '@/lib/platform-mode';

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx || !isOfficeRole(ctx.role) || !ctx.officeId) return apiErr('غير مصرح', 403);
    const modeError = await platformModeGuard(ctx.role, ctx.userId);
    if (modeError) return modeError;
    const membership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
    if (!membership) return apiErr('غير مصرح', 403);
    const entitlements = await getOfficeEntitlements(ctx.officeId);
    if (!entitlementEnabled(entitlements, 'CANDIDATE_DATABASE')) return apiErr('البحث في المرشحين غير متاح في الخطة الحالية', 403);
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const where: Prisma.LawyerProfileWhereInput = {
      deletedAt: null,
      isAvailable: true,
      user: { isActive: true, status: 'ACTIVE', deletedAt: null },
      OR: [{ preferences: { is: null } }, { preferences: { is: { profileVisible: true } } }],
    };
    const query = searchParams.get('q')?.trim().slice(0, 120);
    if (query) {
      where.AND = [{ OR: [
        { firstName: { contains: query, mode: 'insensitive' } },
        { lastName: { contains: query, mode: 'insensitive' } },
        { bio: { contains: query, mode: 'insensitive' } },
        { university: { contains: query, mode: 'insensitive' } },
        { skills: { some: { skill: { name: { contains: query, mode: 'insensitive' } } } } },
      ] }];
    }
    const governorateId = searchParams.get('governorateId');
    if (governorateId) where.governorateId = governorateId;
    const minExperience = Number(searchParams.get('minExperience') ?? '');
    if (Number.isInteger(minExperience) && minExperience >= 0) where.yearsOfExperience = { gte: minExperience };
    const [items, total] = await Promise.all([
      db.lawyerProfile.findMany({
        where, skip, take: limit, orderBy: [{ yearsOfExperience: 'desc' }, { updatedAt: 'desc' }],
        select: {
          id: true, firstName: true, lastName: true, avatarUrl: true, yearsOfExperience: true,
          university: true, graduationYear: true, bio: true, isAvailable: true, canRelocate: true,
          user: { select: { id: true, role: true, name: true } },
          governorate: { select: { id: true, name: true } }, city: { select: { id: true, name: true } },
          barRecords: { orderBy: { createdAt: 'desc' }, take: 1, select: { barDegree: true, verificationStatus: true } },
          practiceAreas: { select: { practiceArea: { select: { id: true, name: true } } } },
          skills: { select: { skill: { select: { id: true, name: true } } } },
        },
      }),
      db.lawyerProfile.count({ where }),
    ]);
    return apiPaginated(items, total, page, limit);
  } catch (error) {
    console.error('[CANDIDATES] GET error:', error);
    return apiErr('تعذر تحميل المرشحين', 500);
  }
}
