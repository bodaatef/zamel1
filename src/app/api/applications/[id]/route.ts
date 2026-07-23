import { ApplicationStatus } from '@prisma/client';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, requirePermission, verifyOfficeMembership } from '@/lib/auth/context';
import { Permission, isLawyerRole } from '@/lib/auth/security';
import { apiOk, apiErr } from '@/lib/api-helpers';

export const VALID_APPLICATION_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  SUBMITTED: [ApplicationStatus.VIEWED, ApplicationStatus.WITHDRAWN],
  VIEWED: [ApplicationStatus.UNDER_REVIEW, ApplicationStatus.SHORTLISTED, ApplicationStatus.NOT_SELECTED, ApplicationStatus.WITHDRAWN],
  UNDER_REVIEW: [ApplicationStatus.SHORTLISTED, ApplicationStatus.NOT_SELECTED, ApplicationStatus.WITHDRAWN],
  SHORTLISTED: [ApplicationStatus.CONTACT_REQUESTED, ApplicationStatus.INTERVIEW, ApplicationStatus.NOT_SELECTED, ApplicationStatus.WITHDRAWN],
  CONTACT_REQUESTED: [ApplicationStatus.CONTACT_APPROVED, ApplicationStatus.CONTACT_DECLINED],
  CONTACT_APPROVED: [ApplicationStatus.INTERVIEW, ApplicationStatus.OFFERED, ApplicationStatus.NOT_SELECTED],
  CONTACT_DECLINED: [ApplicationStatus.NOT_SELECTED],
  INTERVIEW: [ApplicationStatus.OFFERED, ApplicationStatus.NOT_SELECTED],
  OFFERED: [ApplicationStatus.HIRED, ApplicationStatus.NOT_SELECTED],
  HIRED: [],
  NOT_SELECTED: [],
  WITHDRAWN: [],
  CLOSED: [],
};

async function handler(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const { id } = await params;

    const permissionError = requirePermission(ctx.role, Permission.APPLICATION_UPDATE);
    if (permissionError) return permissionError;

    const application = await db.application.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        userId: true,
        opportunity: { select: { id: true, officeId: true, title: true } },
        lawyerProfile: { select: { id: true, userId: true, firstName: true, lastName: true } },
        answers: true,
        statusHistory: true,
      },
    });
    if (!application) return apiErr('الطلب غير موجود', 404);

    if (isLawyerRole(ctx.role)) {
      const hasWithdrawPermission = requirePermission(ctx.role, Permission.APPLICATION_WITHDRAW);
      if (hasWithdrawPermission) return hasWithdrawPermission;
      if (!application.lawyerProfile || application.lawyerProfile.userId !== ctx.userId) {
        return apiErr('غير مصرح', 403);
      }
    } else if (ctx.officeId) {
      const membership = await verifyOfficeMembership(ctx.userId, application.opportunity.officeId);
      if (!membership) return apiErr('غير مصرح', 403);
    } else if (!ctx.isPlatformAdmin) {
      return apiErr('غير مصرح', 403);
    }

    const body: unknown = await request.json().catch(() => ({}));
    if (!body || typeof body !== 'object') return apiErr('بيانات الطلب غير صحيحة', 400);
    const data = body as Record<string, unknown>;

    const newStatus = typeof data.status === 'string' ? data.status.trim() : '';
    if (!newStatus || !Object.values(ApplicationStatus).includes(newStatus as ApplicationStatus)) {
      return apiErr('حالة غير صالحة', 400);
    }

    if (isLawyerRole(ctx.role) && newStatus !== ApplicationStatus.WITHDRAWN) {
      return apiErr('يمكنك فقط سحب الطلب', 403);
    }

    const allowed = VALID_APPLICATION_TRANSITIONS[application.status];
    if (!allowed || !allowed.includes(newStatus as ApplicationStatus)) {
      return apiErr(`لا يمكن التحويل من ${application.status} إلى ${newStatus}`, 409);
    }

    const reason = typeof data.reason === 'string' ? data.reason.trim() : null;
    const changedBy = ctx.userId;

    const updated = await db.$transaction(async (tx) => {
      const app = await tx.application.update({
        where: { id },
        data: { status: newStatus as ApplicationStatus },
        include: {
          opportunity: { select: { id: true, title: true, office: { select: { id: true, name: true } } } },
          lawyerProfile: { select: { id: true, firstName: true, lastName: true, user: { select: { id: true, name: true } } } },
        },
      });

      await tx.applicationStatusHistory.create({
        data: {
          applicationId: id,
          fromStatus: application.status,
          toStatus: newStatus as ApplicationStatus,
          changedBy,
          reason,
        },
      });

      if (application.lawyerProfile?.userId) {
        const statusLabels: Record<string, string> = {
          SUBMITTED: 'تم تقديم طلبك',
          VIEWED: 'تمت مراجعة طلبك',
          UNDER_REVIEW: 'طلبك قيد المراجعة',
          SHORTLISTED: 'تم اختيارك في القائمة المختارة',
          CONTACT_REQUESTED: 'يرغب المكتب في التواصل معك',
          CONTACT_APPROVED: 'تمت الموافقة على طلب التواصل',
          CONTACT_DECLINED: 'تم رفض طلب التواصل',
          INTERVIEW: 'تم دعوتك لمقابلة',
          OFFERED: 'تم عرض الفرصة عليك',
          HIRED: 'تم توظيفك',
          NOT_SELECTED: 'لم يتم اختيارك',
          WITHDRAWN: 'تم سحب الطلب',
          CLOSED: 'تم إغلاق الفرصة',
        };

        await tx.notification.create({
          data: {
            userId: application.lawyerProfile.userId,
            type: 'APPLICATION_STATUS_CHANGED',
            title: 'تحديث حالة الطلب',
            body: `حالة طلبك على فرصة «${application.opportunity.title}» تم تغييرها إلى: ${statusLabels[newStatus] || newStatus}`,
            data: JSON.stringify({ applicationId: id, fromStatus: application.status, toStatus: newStatus }),
            link: '/dashboard/lawyer/applications',
          },
        });
      }

      await tx.auditLog.create({
        data: {
          userId: ctx.userId,
          officeId: ctx.officeId,
          action: 'application.status_changed',
          entityType: 'Application',
          entityId: id,
          oldValue: application.status,
          newValue: newStatus,
          metadata: reason ? JSON.stringify({ reason }) : undefined,
        },
      });

      return app;
    });

    return apiOk({ data: updated });
  } catch (error) {
    console.error('[APP] PATCH error:', error);
    return apiErr('حدث خطأ', 500);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handler(request, { params });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const { id } = await params;

    const application = await db.application.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        opportunity: { select: { id: true, officeId: true, title: true } },
        lawyerProfile: { select: { id: true, userId: true, firstName: true, lastName: true } },
        answers: true,
        statusHistory: true,
      },
    });
    if (!application) return apiErr('الطلب غير موجود', 404);

    if (isLawyerRole(ctx.role)) {
      const permissionError = requirePermission(ctx.role, Permission.APPLICATION_WITHDRAW);
      if (permissionError) return permissionError;
      if (!application.lawyerProfile || application.lawyerProfile.userId !== ctx.userId) {
        return apiErr('غير مصرح', 403);
      }

      const allowed = VALID_APPLICATION_TRANSITIONS[application.status];
      if (!allowed || !allowed.includes(ApplicationStatus.WITHDRAWN)) {
        return apiErr(`لا يمكن سحب الطلب من حالة ${application.status}`, 409);
      }

      const synthetic = new NextRequest(request.url, {
        method: 'PATCH',
        headers: request.headers,
        body: JSON.stringify({ status: ApplicationStatus.WITHDRAWN }),
      });
      return handler(synthetic, { params });
    }

    if (ctx.officeId) {
      const permissionError = requirePermission(ctx.role, Permission.APPLICATION_UPDATE);
      if (permissionError) return permissionError;

      const membership = await verifyOfficeMembership(ctx.userId, application.opportunity.officeId);
      if (!membership) return apiErr('غير مصرح', 403);

      const allowed = VALID_APPLICATION_TRANSITIONS[application.status];
      if (!allowed || !allowed.includes(ApplicationStatus.NOT_SELECTED)) {
        return apiErr(`لا يمكن رفض الطلب من حالة ${application.status}`, 409);
      }

      const synthetic = new NextRequest(request.url, {
        method: 'PATCH',
        headers: request.headers,
        body: JSON.stringify({ status: ApplicationStatus.NOT_SELECTED }),
      });
      return handler(synthetic, { params });
    }

    return apiErr('غير مصرح', 403);
  } catch (error) {
    console.error('[APP] DELETE error:', error);
    return apiErr('حدث خطأ', 500);
  }
}
