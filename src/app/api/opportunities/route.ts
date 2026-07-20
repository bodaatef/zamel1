/**
 * GET  /api/opportunities          — Public listing (with filters, pagination)
 * POST /api/opportunities          — Create opportunity (office owner/recruiter)
 */

import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, requirePermission } from '@/lib/auth/context';
import { Permission } from '@/lib/auth/security';
import { platformModeGuard } from '@/lib/platform-mode';
import {
  apiOk,
  apiErr,
  apiPaginated,
  parsePagination,
  parseOpportunityFilters,
  OPPORTUNITY_PUBLIC_INCLUDE,
} from '@/lib/api-helpers';

// ==================== GET (Public listing) ====================

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const where = parseOpportunityFilters(searchParams);

    // Public listing: only show PUBLISHED opportunities (unless admin)
    const ctx = await getRequestContext(request);
    const isAdmin = ctx?.isPlatformAdmin;

    if (!isAdmin) {
      where.status = 'PUBLISHED';
      where.deletedAt = null;
    }

    const [data, total] = await Promise.all([
      db.opportunity.findMany({
        where,
        include: OPPORTUNITY_PUBLIC_INCLUDE,
        orderBy: [
          { isFeatured: 'desc' },
          { isUrgent: 'desc' },
          { createdAt: 'desc' },
        ],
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

// ==================== POST (Create) ====================

export async function POST(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);

    // Platform mode check
    const modeGuard = await platformModeGuard(ctx.role, ctx.userId);
    if (modeGuard) return modeGuard;

    // Permission check
    const permErr = requirePermission(ctx.role, Permission.OPPORTUNITY_CREATE);
    if (permErr) return permErr;

    // Must have an office context
    if (!ctx.officeId) {
      return apiErr('يجب اختيار مكتب أولاً', 400);
    }

    // Verify membership in this office
    const { verifyOfficeMembership } = await import('@/lib/auth/context');
    const membership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
    if (!membership) {
      return apiErr('لست عضواً في هذا المكتب', 403);
    }

    // Office must be active
    const office = await db.office.findUnique({
      where: { id: ctx.officeId },
      select: { id: true, isActive: true, verificationStatus: true },
    });
    if (!office || !office.isActive) {
      return apiErr('المكتب غير نشط', 403);
    }

    const body = await request.json();

    // Validate required fields
    const { title, description, type } = body;
    if (!title || !description || !type) {
      return apiErr('العنوان والوصف والنوع مطلوبة', 400);
    }

    // Validate type against enum
    const validTypes = [
      'INTERNSHIP', 'FULL_TIME_JOB', 'PART_TIME_JOB', 'TEMPORARY_ROLE',
      'REMOTE_LEGAL_SUPPORT', 'LEGAL_RESEARCH_SUPPORT', 'LEGAL_DRAFTING_SUPPORT',
      'TRANSLATION_SUPPORT', 'COURT_COVERAGE', 'PROCEDURE_SUPPORT',
      'DOCUMENT_COLLECTION', 'CORPORATE_PROCEDURES', 'OTHER',
    ];
    if (!validTypes.includes(type)) {
      return apiErr('نوع الفرصة غير صالح', 422);
    }

    // Create opportunity
    const opportunity = await db.opportunity.create({
      data: {
        officeId: ctx.officeId,
        title: String(title).trim(),
        titleEn: body.titleEn ? String(body.titleEn).trim() : null,
        description: String(description).trim(),
        type,
        workMode: body.workMode ?? 'ONSITE',
        requiredBarDegree: body.requiredBarDegree ?? null,
        minimumExperience: body.minimumExperience ?? null,
        governorateId: body.governorateId ?? null,
        cityId: body.cityId ?? null,
        address: body.address ? String(body.address).trim() : null,
        applicationDeadline: body.applicationDeadline ? new Date(body.applicationDeadline) : null,
        startDate: body.startDate ? new Date(body.startDate) : null,
        endDate: body.endDate ? new Date(body.endDate) : null,
        startTime: body.startTime ?? null,
        endTime: body.endTime ?? null,
        workingHours: body.workingHours ?? null,
        openingsCount: Math.max(1, parseInt(body.openingsCount) || 1),
        compensationType: body.compensationType ?? 'NEGOTIABLE',
        compensationMin: body.compensationMin ?? null,
        compensationMax: body.compensationMax ?? null,
        currency: body.currency ?? 'EGP',
        isUrgent: Boolean(body.isUrgent),
        status: 'DRAFT', // Always start as draft; PENDING_REVIEW for submission
      },
      include: OPPORTUNITY_PUBLIC_INCLUDE,
    });

    return apiOk({ data: opportunity }, 201);
  } catch (error) {
    console.error('[OPP] POST error:', error);
    return apiErr('حدث خطأ في إنشاء الفرصة', 500);
  }
}
