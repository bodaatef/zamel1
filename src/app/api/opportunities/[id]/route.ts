/**
 * GET    /api/opportunities/[id]  — View opportunity (public)
 * PATCH  /api/opportunities/[id]  — Update opportunity (office owner/recruiter)
 * DELETE /api/opportunities/[id]  — Soft-delete opportunity (office owner only)
 */

import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, requirePermission, verifyOfficeMembership } from '@/lib/auth/context';
import { Permission } from '@/lib/auth/security';
import { apiOk, apiErr, OPPORTUNITY_PUBLIC_INCLUDE } from '@/lib/api-helpers';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// ==================== GET ====================

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const opportunity = await db.opportunity.findFirst({
      where: { id, deletedAt: null },
      include: {
        ...OPPORTUNITY_PUBLIC_INCLUDE,
        questions: { select: { id: true, question: true, type: true, required: true, options: true } },
        _count: { select: { applications: true } },
      },
    });

    if (!opportunity) return apiErr('الفرصة غير موجودة', 404);

    // Increment view count (fire and forget)
    db.opportunity.update({ where: { id }, data: { viewsCount: { increment: 1 } } }).catch(() => {});

    return apiOk({ data: opportunity });
  } catch (error) {
    console.error('[OPP] GET by id error:', error);
    return apiErr('حدث خطأ', 500);
  }
}

// ==================== PATCH ====================

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);

    const permErr = requirePermission(ctx.role, Permission.OPPORTUNITY_UPDATE);
    if (permErr) return permErr;

    const existing = await db.opportunity.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, officeId: true, status: true },
    });
    if (!existing) return apiErr('الفرصة غير موجودة', 404);

    // Tenant isolation: must own the opportunity
    const membership = await verifyOfficeMembership(ctx.userId, existing.officeId);
    if (!membership) return apiErr('لست عضواً في المكتب المالك', 403);

    const body = await request.json();

    // Fields allowed to update
    const allowed: Record<string, unknown> = {};
    const updatable = [
      'title', 'titleEn', 'description', 'type', 'workMode',
      'requiredBarDegree', 'minimumExperience', 'governorateId', 'cityId', 'address',
      'applicationDeadline', 'startDate', 'endDate', 'startTime', 'endTime', 'workingHours',
      'openingsCount', 'compensationType', 'compensationMin', 'compensationMax', 'currency',
      'isUrgent', 'isFeatured',
    ];

    for (const key of updatable) {
      if (body[key] !== undefined) {
        allowed[key] = body[key];
      }
    }

    // Status transitions
    const { status } = body;
    if (status) {
      const validStatuses = ['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'PAUSED', 'FILLED', 'ARCHIVED'];
      if (!validStatuses.includes(status)) {
        return apiErr('حالة غير صالحة', 422);
      }
      allowed.status = status;
    }

    if (Object.keys(allowed).length === 0) {
      return apiErr('لا توجد حقول للتحديث', 400);
    }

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

// ==================== DELETE ====================

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);

    const permErr = requirePermission(ctx.role, Permission.OPPORTUNITY_DELETE);
    if (permErr) return permErr;

    const existing = await db.opportunity.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, officeId: true },
    });
    if (!existing) return apiErr('الفرصة غير موجودة', 404);

    const membership = await verifyOfficeMembership(ctx.userId, existing.officeId);
    if (!membership) return apiErr('لست عضواً في المكتب المالك', 403);

    // Soft delete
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
