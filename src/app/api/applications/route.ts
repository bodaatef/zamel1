/**
 * GET  /api/applications           — My applications (lawyer) or office applications
 * POST /api/applications           — Submit application to an opportunity
 */

import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, requirePermission } from '@/lib/auth/context';
import { Permission, isLawyerRole, isOfficeRole } from '@/lib/auth/security';
import { apiOk, apiErr, apiPaginated, parsePagination } from '@/lib/api-helpers';

// ==================== GET ====================

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);

    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);

    const where: Record<string, unknown> = {};

    if (isLawyerRole(ctx.role)) {
      // Lawyer sees their own applications
      where.userId = ctx.userId;
    } else if (isOfficeRole(ctx.role) && ctx.officeId) {
      // Office sees applications for their opportunities
      where.opportunity = { officeId: ctx.officeId };
    } else {
      return apiErr('غير مصرح', 403);
    }

    const status = searchParams.get('status');
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      db.application.findMany({
        where,
        include: {
          opportunity: {
            select: {
              id: true,
              title: true,
              type: true,
              status: true,
              office: { select: { id: true, name: true, slug: true, logoUrl: true } },
            },
          },
          user: {
            select: { id: true, name: true, email: true, avatar: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip,
      }),
      db.application.count({ where }),
    ]);

    return apiPaginated(data, total, page, limit);
  } catch (error) {
    console.error('[APP] GET error:', error);
    return apiErr('حدث خطأ', 500);
  }
}

// ==================== POST (Submit application) ====================

export async function POST(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);

    const permErr = requirePermission(ctx.role, Permission.APPLICATION_SUBMIT);
    if (permErr) return permErr;

    const body = await request.json();
    const { opportunityId, coverLetter, answers } = body;

    if (!opportunityId) {
      return apiErr('معرف الفرصة مطلوب', 400);
    }

    // Verify opportunity exists and is open
    const opportunity = await db.opportunity.findFirst({
      where: { id: opportunityId, deletedAt: null, status: 'PUBLISHED' },
      select: {
        id: true,
        officeId: true,
        applicationDeadline: true,
        office: { select: { name: true } },
      },
    });

    if (!opportunity) {
      return apiErr('الفرصة غير موجودة أو لم تعد متاحة', 404);
    }

    // Check deadline
    if (opportunity.applicationDeadline && opportunity.applicationDeadline < new Date()) {
      return apiErr('انتهت المدة للتقديم على هذه الفرصة', 400);
    }

    // Check for duplicate application
    const existing = await db.application.findFirst({
      where: { userId: ctx.userId, opportunityId },
      select: { id: true },
    });
    if (existing) {
      return apiErr('لقد قدمت على هذه الفرصة بالفعل', 409);
    }

    // Create application
    const application = await db.application.create({
      data: {
        userId: ctx.userId,
        opportunityId,
        coverLetter: coverLetter ? String(coverLetter).trim() : null,
        status: 'SUBMITTED',
        answers: answers
          ? {
              createMany: {
                data: answers.map((a: { questionId: string; answer: string }) => ({
                  questionId: a.questionId,
                  answer: String(a.answer),
                })),
              },
            }
          : undefined,
      },
      include: {
        opportunity: {
          select: {
            id: true,
            title: true,
            office: { select: { name: true } },
          },
        },
      },
    });

    // Increment application count
    await db.opportunity.update({
      where: { id: opportunityId },
      data: { applicationCount: { increment: 1 } },
    });

    return apiOk({ data: application, message: 'تم التقديم بنجاح' }, 201);
  } catch (error) {
    console.error('[APP] POST error:', error);
    return apiErr('حدث خطأ في التقديم', 500);
  }
}
