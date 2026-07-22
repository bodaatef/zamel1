import { ApplicationStatus } from '@prisma/client';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, verifyOfficeMembership } from '@/lib/auth/context';
import { apiErr, apiOk } from '@/lib/api-helpers';
import { isLawyerRole, isOfficeRole } from '@/lib/auth/security';
import { getClientIP } from '@/lib/auth/security';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);

    const contactRequest = await db.contactRequest.findUnique({
      where: { id },
      include: {
        office: { select: { id: true, name: true, logoUrl: true } },
        requesterUser: { select: { id: true, name: true, avatarUrl: true } },
        targetUser: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
            email: true,
            phone: true,
            lawyerProfile: { select: { linkedinUrl: true, cvUrl: true } },
          },
        },
        application: { select: { id: true, opportunity: { select: { id: true, title: true } } } },
        reveal: true,
      },
    });

    if (!contactRequest) return apiErr('طلب التواصل غير موجود', 404);

    const isTarget = contactRequest.targetUserId === ctx.userId;
    const isOfficeMember = ctx.officeId
      ? (await verifyOfficeMembership(ctx.userId, contactRequest.officeId)) !== null
      : false;

    if (!isTarget && !isOfficeMember && !ctx.isPlatformAdmin) return apiErr('غير مصرح', 403);

    const mayViewContact = ctx.isPlatformAdmin || isTarget || (
      isOfficeMember && contactRequest.status === 'APPROVED'
    );

    const data = {
      ...contactRequest,
      targetUser: {
        id: contactRequest.targetUser.id,
        name: contactRequest.targetUser.name,
        avatarUrl: contactRequest.targetUser.avatarUrl,
        email: mayViewContact && contactRequest.reveal?.emailRevealed ? contactRequest.targetUser.email : null,
        phone: mayViewContact && contactRequest.reveal?.phoneRevealed ? contactRequest.targetUser.phone : null,
        linkedinUrl: mayViewContact && contactRequest.reveal?.linkedinRevealed ? contactRequest.targetUser.lawyerProfile?.linkedinUrl ?? null : null,
        cvUrl: mayViewContact && contactRequest.reveal?.cvRevealed ? contactRequest.targetUser.lawyerProfile?.cvUrl ?? null : null,
      },
    };

    return apiOk({ data });
  } catch (error) {
    console.error('[CONTACT] GET by id error:', error);
    return apiErr('تعذر تحميل طلب التواصل', 500);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);

    const contactRequest = await db.contactRequest.findUnique({
      where: { id },
      include: {
        office: { select: { id: true, name: true } },
        targetUser: { select: { id: true, name: true } },
        application: { select: { id: true, status: true, opportunity: { select: { title: true } } } },
        reveal: true,
      },
    });

    if (!contactRequest) return apiErr('طلب التواصل غير موجود', 404);

    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return apiErr('بيانات الطلب غير صحيحة', 400);
    const data = body as Record<string, unknown>;

    const ip = getClientIP(request);
    const userAgent = request.headers.get('user-agent') ?? null;

    if (isLawyerRole(ctx.role)) {
      if (contactRequest.targetUserId !== ctx.userId) return apiErr('غير مصرح', 403);
      if (contactRequest.status !== 'PENDING') return apiErr('تم الرد على هذا الطلب بالفعل', 409);

      const status = data.status as string | undefined;
      if (!status || !['APPROVED', 'DECLINED'].includes(status)) return apiErr('حالة غير صالحة', 400);

      const now = new Date();

      if (status === 'APPROVED') {
        const phoneRevealed = typeof data.phoneRevealed === 'boolean' ? data.phoneRevealed : true;
        const emailRevealed = typeof data.emailRevealed === 'boolean' ? data.emailRevealed : true;
        const linkedinRevealed = typeof data.linkedinRevealed === 'boolean' ? data.linkedinRevealed : true;
        const cvRevealed = typeof data.cvRevealed === 'boolean' ? data.cvRevealed : true;

        const result = await db.$transaction(async (tx) => {
          const updated = await tx.contactRequest.update({
            where: { id },
            data: { status: 'APPROVED', respondedAt: now, respondedBy: ctx.userId },
          });

          if (contactRequest.reveal) {
            await tx.contactReveal.update({
              where: { contactRequestId: id },
              data: { phoneRevealed, emailRevealed, linkedinRevealed, cvRevealed, revealedAt: now },
            });
          } else {
            await tx.contactReveal.create({
              data: { contactRequestId: id, phoneRevealed, emailRevealed, linkedinRevealed, cvRevealed, revealedAt: now },
            });
          }

          if (contactRequest.application) {
            await tx.application.update({
              where: { id: contactRequest.applicationId! },
              data: { status: 'CONTACT_APPROVED' as ApplicationStatus },
            });
            await tx.applicationStatusHistory.create({
              data: {
                applicationId: contactRequest.applicationId!,
                fromStatus: contactRequest.application.status as ApplicationStatus,
                toStatus: 'CONTACT_APPROVED',
                changedBy: ctx.userId,
                reason: 'وافق المحامي على طلب التواصل',
              },
            });
          }

          await tx.notification.create({
            data: {
              userId: contactRequest.applicantUserId,
              type: 'CONTACT_APPROVED',
              title: 'تم قبول طلب التواصل',
              body: `وافق ${contactRequest.targetUser.name} على طلب التواصل${contactRequest.application ? ` بخصوص فرصة «${contactRequest.application.opportunity.title}»` : ''}`,
              link: '/dashboard/office/contacts',
              data: JSON.stringify({ contactRequestId: id }),
            },
          });

          await tx.auditLog.create({
            data: {
              userId: ctx.userId,
              officeId: contactRequest.officeId,
              action: 'CONTACT_REQUEST_APPROVED',
              entityType: 'ContactRequest',
              entityId: id,
              newValue: JSON.stringify({ status: 'APPROVED', phoneRevealed, emailRevealed, linkedinRevealed, cvRevealed }),
              ipAddress: ip,
              userAgent,
            },
          });

          return updated;
        });

        return apiOk({ data: result, message: 'تم قبول طلب التواصل' });
      }

      const result = await db.$transaction(async (tx) => {
        const updated = await tx.contactRequest.update({
          where: { id },
          data: { status: 'DECLINED', respondedAt: now, respondedBy: ctx.userId },
        });

        if (contactRequest.application) {
          await tx.application.update({
            where: { id: contactRequest.applicationId! },
            data: { status: 'CONTACT_DECLINED' as ApplicationStatus },
          });
          await tx.applicationStatusHistory.create({
            data: {
              applicationId: contactRequest.applicationId!,
              fromStatus: contactRequest.application.status as ApplicationStatus,
              toStatus: 'CONTACT_DECLINED',
              changedBy: ctx.userId,
              reason: 'رفض المحامي طلب التواصل',
            },
          });
        }

        await tx.notification.create({
          data: {
            userId: contactRequest.applicantUserId,
            type: 'CONTACT_DECLINED',
            title: 'تم رفض طلب التواصل',
            body: `رفض ${contactRequest.targetUser.name} طلب التواصل${contactRequest.application ? ` بخصوص فرصة «${contactRequest.application.opportunity.title}»` : ''}`,
            link: '/dashboard/office/contacts',
            data: JSON.stringify({ contactRequestId: id }),
          },
        });

        await tx.auditLog.create({
          data: {
            userId: ctx.userId,
            officeId: contactRequest.officeId,
            action: 'CONTACT_REQUEST_DECLINED',
            entityType: 'ContactRequest',
            entityId: id,
            newValue: JSON.stringify({ status: 'DECLINED' }),
            ipAddress: ip,
            userAgent,
          },
        });

        return updated;
      });

      return apiOk({ data: result, message: 'تم رفض طلب التواصل' });
    }

    if (isOfficeRole(ctx.role)) {
      if (!ctx.officeId) return apiErr('غير مصرح', 403);
      const membership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
      if (!membership) return apiErr('غير مصرح', 403);
      if (contactRequest.officeId !== ctx.officeId) return apiErr('غير مصرح', 403);

      if (data.status) return apiErr('لا يمكن تغيير حالة الموافقة من المكتب', 403);

      const updateData: Record<string, unknown> = {};
      if (typeof data.message === 'string') updateData.message = data.message.trim().slice(0, 2000) || null;

      if (Object.keys(updateData).length === 0) return apiErr('لا توجد حقول للتحديث', 400);

      const result = await db.contactRequest.update({
        where: { id },
        data: updateData,
      });

      await db.auditLog.create({
        data: {
          userId: ctx.userId,
          officeId: ctx.officeId,
          action: 'CONTACT_REQUEST_UPDATED',
          entityType: 'ContactRequest',
          entityId: id,
          newValue: JSON.stringify(updateData),
          ipAddress: ip,
          userAgent,
        },
      });

      return apiOk({ data: result, message: 'تم تحديث طلب التواصل' });
    }

    return apiErr('غير مصرح', 403);
  } catch (error) {
    console.error('[CONTACT] PATCH error:', error);
    return apiErr('تعذر تحديث طلب التواصل', 500);
  }
}
