import { ApplicationStatus, ContactRequestStatus, Prisma } from '@prisma/client';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, verifyOfficeMembership } from '@/lib/auth/context';
import { apiErr, apiOk, apiPaginated, parsePagination } from '@/lib/api-helpers';
import { isLawyerRole, isOfficeRole } from '@/lib/auth/security';
import { entitlementEnabled, getOfficeEntitlements } from '@/lib/entitlements';
import { platformModeGuard } from '@/lib/platform-mode';

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const where: Prisma.ContactRequestWhereInput = {};
    if (isLawyerRole(ctx.role)) where.targetUserId = ctx.userId;
    else if (isOfficeRole(ctx.role) && ctx.officeId) {
      const membership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
      if (!membership) return apiErr('غير مصرح', 403);
      where.officeId = ctx.officeId;
    } else if (!ctx.isPlatformAdmin) return apiErr('غير مصرح', 403);

    const status = searchParams.get('status');
    if (status && Object.values(ContactRequestStatus).includes(status as ContactRequestStatus)) {
      where.status = status as ContactRequestStatus;
    }

    const [items, total] = await Promise.all([
      db.contactRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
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
      }),
      db.contactRequest.count({ where }),
    ]);

    const safeItems = items.map((item) => {
      const mayViewContact = ctx.isPlatformAdmin || item.targetUserId === ctx.userId || (
        item.officeId === ctx.officeId && item.status === 'APPROVED'
      );
      return {
        ...item,
        targetUser: {
          id: item.targetUser.id,
          name: item.targetUser.name,
          avatarUrl: item.targetUser.avatarUrl,
          email: mayViewContact && item.reveal?.emailRevealed ? item.targetUser.email : null,
          phone: mayViewContact && item.reveal?.phoneRevealed ? item.targetUser.phone : null,
          linkedinUrl: mayViewContact && item.reveal?.linkedinRevealed ? item.targetUser.lawyerProfile?.linkedinUrl ?? null : null,
          cvUrl: mayViewContact && item.reveal?.cvRevealed ? item.targetUser.lawyerProfile?.cvUrl ?? null : null,
        },
      };
    });
    return apiPaginated(safeItems, total, page, limit);
  } catch (error) {
    console.error('[CONTACT] GET error:', error);
    return apiErr('تعذر تحميل طلبات التواصل', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx || !isOfficeRole(ctx.role) || !ctx.officeId) return apiErr('غير مصرح', 403);
    const modeError = await platformModeGuard(ctx.role, ctx.userId);
    if (modeError) return modeError;
    const membership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
    if (!membership || !['OFFICE_OWNER', 'OFFICE_RECRUITER'].includes(membership.role)) return apiErr('غير مصرح', 403);
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return apiErr('بيانات الطلب غير صحيحة', 400);
    const data = body as Record<string, unknown>;
    const applicationId = typeof data.applicationId === 'string' ? data.applicationId : '';
    const candidateUserId = typeof data.candidateUserId === 'string' ? data.candidateUserId : '';
    const message = typeof data.message === 'string' ? data.message.trim().slice(0, 2000) || null : null;
    if (!applicationId && !candidateUserId) return apiErr('معرف طلب التقديم أو المرشح مطلوب', 400);

    let targetUserId = candidateUserId;
    let opportunity: { id: string; title: string } | null = null;
    let applicationStatus: string | null = null;
    if (applicationId) {
      const application = await db.application.findFirst({
        where: { id: applicationId, opportunity: { officeId: ctx.officeId } },
        select: { id: true, status: true, lawyerProfile: { select: { userId: true } }, opportunity: { select: { id: true, title: true } } },
      });
      if (!application) return apiErr('طلب التقديم غير موجود', 404);
      if (['NOT_SELECTED', 'WITHDRAWN', 'CLOSED'].includes(application.status)) return apiErr('لا يمكن طلب التواصل لهذا الطلب', 409);
      targetUserId = application.lawyerProfile.userId;
      opportunity = application.opportunity;
      applicationStatus = application.status;
    } else {
      const entitlements = await getOfficeEntitlements(ctx.officeId);
      if (!entitlementEnabled(entitlements, 'CANDIDATE_DATABASE')) {
        return apiErr('البحث والتواصل المباشر مع المرشحين غير متاح في الخطة الحالية', 403);
      }
      const candidate = await db.lawyerProfile.findFirst({
        where: {
          userId: candidateUserId, deletedAt: null, isAvailable: true,
          user: { isActive: true, status: 'ACTIVE', deletedAt: null },
          OR: [{ preferences: { is: null } }, { preferences: { is: { profileVisible: true } } }],
        },
        select: { userId: true },
      });
      if (!candidate) return apiErr('المرشح غير متاح للتواصل', 404);
      const duplicate = await db.contactRequest.findFirst({ where: { officeId: ctx.officeId, targetUserId: candidate.userId, applicationId: null, status: { in: ['PENDING', 'APPROVED'] } }, select: { id: true } });
      if (duplicate) return apiErr('يوجد طلب تواصل قائم مع هذا المرشح', 409);
      targetUserId = candidate.userId;
    }

    const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    const result = await db.$transaction(async (tx) => {
      const contact = await tx.contactRequest.create({
        data: {
          officeId: ctx.officeId!, applicantUserId: targetUserId, targetUserId,
          requesterUserId: ctx.userId, applicationId: applicationId || null, message, expiresAt,
        },
        select: { id: true, status: true, expiresAt: true, createdAt: true },
      });
      if (applicationId && applicationStatus && opportunity) {
        await tx.application.update({ where: { id: applicationId }, data: { status: 'CONTACT_REQUESTED' } });
        await tx.applicationStatusHistory.create({ data: { applicationId, fromStatus: applicationStatus as ApplicationStatus, toStatus: 'CONTACT_REQUESTED', changedBy: ctx.userId, reason: 'طلب المكتب التواصل مع المتقدم' } });
      }
      await tx.notification.create({
        data: {
          userId: targetUserId, type: 'CONTACT_REQUEST', title: 'طلب تواصل جديد',
          body: opportunity ? `يرغب المكتب في التواصل معك بخصوص فرصة «${opportunity.title}»` : 'يرغب مكتب في التواصل معك بخصوص فرصة مهنية',
          link: '/dashboard/lawyer/contacts', data: JSON.stringify({ contactRequestId: contact.id, applicationId: applicationId || null }),
        },
      });
      return contact;
    });
    return apiOk({ data: result, message: 'تم إرسال طلب التواصل' }, 201);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return apiErr('تم إرسال طلب تواصل لهذا الطلب بالفعل', 409);
    console.error('[CONTACT] POST error:', error);
    return apiErr('تعذر إرسال طلب التواصل', 500);
  }
}
