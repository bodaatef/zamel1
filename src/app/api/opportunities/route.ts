import {
  BarDegree,
  CompensationType,
  OpportunityType,
  WorkMode,
  Prisma,
} from '@prisma/client';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, requirePermission, requireVerifiedEmail, verifyOfficeMembership } from '@/lib/auth/context';
import { Permission } from '@/lib/auth/security';
import { platformModeGuard } from '@/lib/platform-mode';
import { entitlementLimit, getOfficeEntitlements } from '@/lib/entitlements';
import { apiErr, apiOk, apiPaginated, OPPORTUNITY_PUBLIC_INCLUDE, parseOpportunityFilters, parsePagination } from '@/lib/api-helpers';

function dateValue(value: unknown): Date | null | undefined {
  if (value === null || value === '') return null;
  if (typeof value !== 'string') return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
function optionalInt(value: unknown): number | null | undefined {
  if (value === null || value === '') return null;
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isInteger(number) ? number : undefined;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const where = parseOpportunityFilters(searchParams);
    const ctx = await getRequestContext(request);
    const ownOfficeScope = searchParams.get('scope') === 'mine' && Boolean(ctx?.officeId);
    if (ownOfficeScope && ctx?.officeId) {
      const membership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
      if (!membership) return apiErr('غير مصرح', 403);
      where.officeId = ctx.officeId;
      where.deletedAt = null;
    } else if (!ctx?.isPlatformAdmin) {
      where.status = 'PUBLISHED';
      where.deletedAt = null;
      if (searchParams.get('includeExpired') !== 'true') {
        where.AND = [
          ...((Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []) as Prisma.OpportunityWhereInput[]),
          { OR: [{ applicationDeadline: null }, { applicationDeadline: { gte: new Date() } }] },
        ];
      }
    }
    const [data, total] = await Promise.all([
      db.opportunity.findMany({
        where,
        include: OPPORTUNITY_PUBLIC_INCLUDE,
        orderBy: [{ isFeatured: 'desc' }, { isUrgent: 'desc' }, { createdAt: 'desc' }],
        take: limit,
        skip,
      }),
      db.opportunity.count({ where }),
    ]);
    return apiPaginated(data, total, page, limit);
  } catch (error) {
    console.error('[OPP] GET error:', error);
    return apiErr('حدث خطأ في جلب الفرص', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const verificationError = await requireVerifiedEmail(ctx.userId);
    if (verificationError) return verificationError;
    const modeError = await platformModeGuard(ctx.role, ctx.userId);
    if (modeError) return modeError;
    const permissionError = requirePermission(ctx.role, Permission.OPPORTUNITY_CREATE);
    if (permissionError) return permissionError;
    if (!ctx.officeId) return apiErr('يجب اختيار مكتب أولاً', 400);
    const membership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
    if (!membership || !['OFFICE_OWNER', 'OFFICE_RECRUITER'].includes(membership.role)) return apiErr('غير مصرح بالنشر لهذا المكتب', 403);

    const office = await db.office.findFirst({
      where: { id: ctx.officeId, isActive: true, deletedAt: null },
      select: { id: true },
    });
    if (!office) return apiErr('المكتب غير نشط', 403);
    const entitlements = await getOfficeEntitlements(ctx.officeId);
    const activeLimit = entitlementLimit(entitlements, 'ACTIVE_OPPORTUNITIES_LIMIT');
    if (activeLimit === null) return apiErr('لا يوجد اشتراك نشط للمكتب', 403);
    const draftCount = await db.opportunity.count({ where: { officeId: ctx.officeId, status: { in: ['DRAFT', 'REJECTED'] }, deletedAt: null } });
    if (draftCount >= 50) return apiErr('تم بلوغ الحد التشغيلي للمسودات. احذف أو أرشف المسودات القديمة أولاً', 409);

    const raw: unknown = await request.json();
    if (!raw || typeof raw !== 'object') return apiErr('بيانات الطلب غير صحيحة', 400);
    const body = raw as Record<string, unknown>;
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const type = body.type as OpportunityType;
    const workMode = (body.workMode ?? WorkMode.ONSITE) as WorkMode;
    const compensationType = (body.compensationType ?? CompensationType.NEGOTIABLE) as CompensationType;
    if (title.length < 5 || title.length > 180 || description.length < 30 || description.length > 20_000) return apiErr('العنوان أو الوصف غير صالح', 422);
    if (!Object.values(OpportunityType).includes(type)) return apiErr('نوع الفرصة غير صالح', 422);
    if (!Object.values(WorkMode).includes(workMode)) return apiErr('نظام العمل غير صالح', 422);
    if (!Object.values(CompensationType).includes(compensationType)) return apiErr('نوع المقابل غير صالح', 422);

    const requiredBarDegree = body.requiredBarDegree == null ? null : body.requiredBarDegree as BarDegree;
    if (requiredBarDegree && !Object.values(BarDegree).includes(requiredBarDegree)) return apiErr('درجة القيد غير صالحة', 422);
    const applicationDeadline = dateValue(body.applicationDeadline);
    const startDate = dateValue(body.startDate);
    const endDate = dateValue(body.endDate);
    if (applicationDeadline === undefined || startDate === undefined || endDate === undefined) return apiErr('صيغة التاريخ غير صحيحة', 422);
    const minimumExperience = optionalInt(body.minimumExperience);
    const openingsCount = optionalInt(body.openingsCount) ?? 1;
    const compensationMin = optionalInt(body.compensationMin);
    const compensationMax = optionalInt(body.compensationMax);
    if ([minimumExperience, compensationMin, compensationMax].includes(undefined) || openingsCount < 1 || openingsCount > 100) return apiErr('القيم الرقمية غير صحيحة', 422);
    if (compensationMin != null && compensationMax != null && compensationMin > compensationMax) return apiErr('الحد الأدنى للمقابل أكبر من الحد الأقصى', 422);

    const opportunity = await db.opportunity.create({
      data: {
        officeId: ctx.officeId,
        title,
        titleEn: typeof body.titleEn === 'string' ? body.titleEn.trim().slice(0, 180) || null : null,
        description,
        type,
        workMode,
        requiredBarDegree,
        minimumExperience,
        governorateId: typeof body.governorateId === 'string' ? body.governorateId : null,
        cityId: typeof body.cityId === 'string' ? body.cityId : null,
        address: typeof body.address === 'string' ? body.address.trim().slice(0, 500) || null : null,
        applicationDeadline,
        startDate,
        endDate,
        startTime: typeof body.startTime === 'string' ? body.startTime.slice(0, 20) : null,
        endTime: typeof body.endTime === 'string' ? body.endTime.slice(0, 20) : null,
        workingHours: typeof body.workingHours === 'string' ? body.workingHours.slice(0, 200) : null,
        openingsCount,
        compensationType,
        compensationMin,
        compensationMax,
        currency: typeof body.currency === 'string' ? body.currency.trim().slice(0, 10) || 'EGP' : 'EGP',
        isUrgent: body.isUrgent === true,
        status: 'DRAFT',
      },
      include: OPPORTUNITY_PUBLIC_INCLUDE,
    });
    return apiOk({ data: opportunity }, 201);
  } catch (error) {
    console.error('[OPP] POST error:', error);
    return apiErr('حدث خطأ في إنشاء الفرصة', 500);
  }
}
