import { OpportunityStatus } from '@prisma/client';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, requirePermission, verifyOfficeMembership } from '@/lib/auth/context';
import { Permission, isAdminRole } from '@/lib/auth/security';
import { apiOk, apiErr, OPPORTUNITY_PUBLIC_INCLUDE } from '@/lib/api-helpers';
import { entitlementLimit, getOfficeEntitlements } from '@/lib/entitlements';

interface RouteParams {
  params: Promise<{ id: string }>;
}

const OFFICE_STATUS_TRANSITIONS: Record<string, OpportunityStatus[]> = {
  DRAFT: [OpportunityStatus.PENDING_REVIEW],
  PAUSED: [OpportunityStatus.PENDING_REVIEW],
};

const ADMIN_STATUS_TRANSITIONS: Record<string, OpportunityStatus[]> = {
  PENDING_REVIEW: [OpportunityStatus.PUBLISHED, OpportunityStatus.REJECTED],
};

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);

    const opportunity = await db.opportunity.findFirst({
      where: { id, deletedAt: null },
      include: {
        ...OPPORTUNITY_PUBLIC_INCLUDE,
        questions: { select: { id: true, question: true, isRequired: true, order: true } },
        _count: { select: { applications: true } },
      },
    });

    if (!opportunity) return apiErr('الفرصة غير موجودة', 404);

    const isPublicViewer = !ctx || (!ctx.isPlatformAdmin && (!ctx.officeId || ctx.officeId !== opportunity.officeId));
    if (isPublicViewer && opportunity.status !== 'PUBLISHED') {
      return apiErr('الفرصة غير موجودة', 404);
    }

    db.opportunity.update({ where: { id }, data: { viewsCount: { increment: 1 } } }).catch(() => {});

    return apiOk({ data: opportunity });
  } catch (error) {
    console.error('[OPP] GET by id error:', error);
    return apiErr('حدث خطأ', 500);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);

    const existing = await db.opportunity.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, officeId: true, status: true, isFeatured: true },
    });
    if (!existing) return apiErr('الفرصة غير موجودة', 404);

    const body = await request.json();
    const { status: requestedStatus, isFeatured, ...fieldUpdates } = body as Record<string, unknown>;

    if (isAdminRole(ctx.role)) {
      const permErr = requirePermission(ctx.role, Permission.OPPORTUNITY_UPDATE);
      if (permErr) return permErr;

      if (requestedStatus) {
        const validAdminTransitions = ADMIN_STATUS_TRANSITIONS[existing.status];
        if (!validAdminTransitions || !validAdminTransitions.includes(requestedStatus as OpportunityStatus)) {
          return apiErr(`لا يمكن التحويل من ${existing.status} إلى ${requestedStatus}`, 409);
        }
        if (requestedStatus === 'PUBLISHED') {
          const permFeatErr = requirePermission(ctx.role, Permission.OPPORTUNITY_FEATURE);
          if (permFeatErr && isFeatured === true) {
            return apiErr('غير مصرح بتمييز الفرص', 403);
          }
          const entitlements = await getOfficeEntitlements(existing.officeId);
          const limit = entitlementLimit(entitlements, 'ACTIVE_OPPORTUNITIES_LIMIT');
          if (limit !== null) {
            const activeCount = await db.opportunity.count({
              where: { officeId: existing.officeId, status: 'PUBLISHED', deletedAt: null, id: { not: id } },
            });
            if (activeCount >= limit) return apiErr('تم بلوغ الحد الأقصى للفرص النشطة', 409);
          }
        }

        const updated = await db.opportunity.update({
          where: { id },
          data: {
            status: requestedStatus as OpportunityStatus,
            reviewedBy: ctx.userId,
            reviewedAt: new Date(),
            ...(requestedStatus === 'REJECTED' && typeof body.rejectionReason === 'string'
              ? { rejectionReason: body.rejectionReason.trim() }
              : {}),
          },
          include: OPPORTUNITY_PUBLIC_INCLUDE,
        });
        return apiOk({ data: updated });
      }

      if (typeof isFeatured === 'boolean') {
        if (isFeatured && !existing.isFeatured) {
          const permFeatErr = requirePermission(ctx.role, Permission.OPPORTUNITY_FEATURE);
          if (permFeatErr) return permFeatErr;
        }
        const updated = await db.opportunity.update({
          where: { id },
          data: { isFeatured },
          include: OPPORTUNITY_PUBLIC_INCLUDE,
        });
        return apiOk({ data: updated });
      }

      const allowed: Record<string, unknown> = {};
      const updatable = [
        'title', 'titleEn', 'description', 'type', 'workMode',
        'requiredBarDegree', 'minimumExperience', 'governorateId', 'cityId', 'address',
        'applicationDeadline', 'startDate', 'endDate', 'startTime', 'endTime', 'workingHours',
        'openingsCount', 'compensationType', 'compensationMin', 'compensationMax', 'currency',
        'isUrgent',
      ];
      for (const key of updatable) {
        if (fieldUpdates[key] !== undefined) allowed[key] = fieldUpdates[key];
      }
      if (Object.keys(allowed).length === 0) return apiErr('لا توجد حقول للتحديث', 400);
      const updated = await db.opportunity.update({ where: { id }, data: allowed, include: OPPORTUNITY_PUBLIC_INCLUDE });
      return apiOk({ data: updated });
    }

    const permErr = requirePermission(ctx.role, Permission.OPPORTUNITY_UPDATE);
    if (permErr) return permErr;

    const membership = await verifyOfficeMembership(ctx.userId, existing.officeId);
    if (!membership) return apiErr('لست عضواً في المكتب المالك', 403);

    if (requestedStatus) {
      const validOfficeTransitions = OFFICE_STATUS_TRANSITIONS[existing.status];
      if (!validOfficeTransitions || !validOfficeTransitions.includes(requestedStatus as OpportunityStatus)) {
        return apiErr(`لا يمكن التحويل من ${existing.status} إلى ${requestedStatus}`, 409);
      }
      if (requestedStatus === 'PUBLISHED' || requestedStatus === 'REJECTED') {
        return apiErr('لا يمكن النشر أو الرفض مباشرة من حساب المكتب', 403);
      }
    }

    if (isFeatured !== undefined) {
      return apiErr('لا يمكن تعديل التمييز مباشرة', 403);
    }

    const allowed: Record<string, unknown> = {};
    const updatable = [
      'title', 'titleEn', 'description', 'type', 'workMode',
      'requiredBarDegree', 'minimumExperience', 'governorateId', 'cityId', 'address',
      'applicationDeadline', 'startDate', 'endDate', 'startTime', 'endTime', 'workingHours',
      'openingsCount', 'compensationType', 'compensationMin', 'compensationMax', 'currency',
      'isUrgent',
    ];
    for (const key of updatable) {
      if (fieldUpdates[key] !== undefined) allowed[key] = fieldUpdates[key];
    }
    if (requestedStatus) allowed.status = requestedStatus;

    if (Object.keys(allowed).length === 0) return apiErr('لا توجد حقول للتحديث', 400);

    const updated = await db.opportunity.update({
      where: { id },
      data: allowed,
      include: OPPORTUNITY_PUBLIC_INCLUDE,
    });

    return apiOk({ data: updated });
  } catch (error) {
    console.error('[OPP] PATCH error:', error);
    return apiErr('حدث خطأ في التحديث', 500);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);

    const permErr = requirePermission(ctx.role, Permission.OPPORTUNITY_DELETE);
    if (permErr) return permErr;

    const existing = await db.opportunity.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, officeId: true, status: true, applicationCount: true },
    });
    if (!existing) return apiErr('الفرصة غير موجودة', 404);

    const membership = await verifyOfficeMembership(ctx.userId, existing.officeId);
    if (!membership) return apiErr('لست عضواً في المكتب المالك', 403);

    if (existing.status === 'PUBLISHED' && existing.applicationCount > 0) {
      return apiErr('لا يمكن حذف فرصة نشطة بها متقدمون. أوقف النشر أولاً.', 409);
    }

    await db.opportunity.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'ARCHIVED' },
    });

    return apiOk({ message: 'تم حذف الفرصة بنجاح' });
  } catch (error) {
    console.error('[OPP] DELETE error:', error);
    return apiErr('حدث خطأ في الحذف', 500);
  }
}
