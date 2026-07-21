import { ApplicationStatus, Prisma } from '@prisma/client';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, requirePermission, requireVerifiedEmail, verifyOfficeMembership } from '@/lib/auth/context';
import { Permission, isLawyerRole, isOfficeRole } from '@/lib/auth/security';
import { checkApplicationRateLimit } from '@/lib/auth/rate-limit';
import { apiErr, apiOk, apiPaginated, parsePagination } from '@/lib/api-helpers';
import { platformModeGuard } from '@/lib/platform-mode';

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const where: Prisma.ApplicationWhereInput = {};

    if (isLawyerRole(ctx.role)) {
      const profile = await db.lawyerProfile.findUnique({ where: { userId: ctx.userId }, select: { id: true } });
      if (!profile) return apiErr('أكمل ملفك الشخصي أولاً', 409);
      where.lawyerProfileId = profile.id;
    } else if (isOfficeRole(ctx.role) && ctx.officeId) {
      const membership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
      if (!membership) return apiErr('غير مصرح', 403);
      where.opportunity = { officeId: ctx.officeId };
    } else if (!ctx.isPlatformAdmin) return apiErr('غير مصرح', 403);

    const status = searchParams.get('status');
    if (status && Object.values(ApplicationStatus).includes(status as ApplicationStatus)) {
      where.status = status as ApplicationStatus;
    }

    const [data, total] = await Promise.all([
      db.application.findMany({
        where,
        include: {
          opportunity: {
            select: {
              id: true, title: true, type: true, status: true,
              office: { select: { id: true, name: true, slug: true, logoUrl: true } },
            },
          },
          lawyerProfile: {
            select: {
              id: true, firstName: true, lastName: true, avatarUrl: true, yearsOfExperience: true,
              user: { select: { id: true, name: true, avatarUrl: true } },
            },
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

export async function POST(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const modeError = await platformModeGuard(ctx.role, ctx.userId);
    if (modeError) return modeError;
    const verificationError = await requireVerifiedEmail(ctx.userId);
    if (verificationError) return verificationError;
    const permissionError = requirePermission(ctx.role, Permission.APPLICATION_SUBMIT);
    if (permissionError) return permissionError;
    if (!checkApplicationRateLimit(ctx.userId).allowed) return apiErr('عدد محاولات التقديم كبير. حاول لاحقاً.', 429);

    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return apiErr('بيانات الطلب غير صحيحة', 400);
    const data = body as Record<string, unknown>;
    const opportunityId = typeof data.opportunityId === 'string' ? data.opportunityId.trim() : '';
    const coverLetter = typeof data.coverLetter === 'string' ? data.coverLetter.trim() : null;
    if (!opportunityId) return apiErr('معرف الفرصة مطلوب', 400);
    if (coverLetter && coverLetter.length > 5000) return apiErr('خطاب التقديم طويل جداً', 422);

    const profile = await db.lawyerProfile.findUnique({ where: { userId: ctx.userId }, select: { id: true } });
    if (!profile) return apiErr('أكمل ملفك الشخصي أولاً', 409);

    const opportunity = await db.opportunity.findFirst({
      where: { id: opportunityId, deletedAt: null, status: 'PUBLISHED' },
      select: { id: true, applicationDeadline: true, questions: { select: { id: true, isRequired: true } } },
    });
    if (!opportunity) return apiErr('الفرصة غير موجودة أو غير متاحة', 404);
    if (opportunity.applicationDeadline && opportunity.applicationDeadline < new Date()) return apiErr('انتهت مدة التقديم', 400);

    const rawAnswers = Array.isArray(data.answers) ? data.answers : [];
    const validQuestionIds = new Set(opportunity.questions.map((question) => question.id));
    const answerMap = new Map<string, string>();
    for (const item of rawAnswers) {
      if (!item || typeof item !== 'object') continue;
      const answer = item as Record<string, unknown>;
      if (typeof answer.questionId !== 'string' || typeof answer.answer !== 'string') continue;
      const value = answer.answer.trim();
      if (validQuestionIds.has(answer.questionId) && value) answerMap.set(answer.questionId, value.slice(0, 4000));
    }
    const answers = Array.from(answerMap, ([questionId, answer]) => ({ questionId, answer }));
    const answered = new Set(answers.map((answer) => answer.questionId));
    if (opportunity.questions.some((question) => question.isRequired && !answered.has(question.id))) {
      return apiErr('يجب الإجابة عن كل الأسئلة المطلوبة', 422);
    }

    const application = await db.$transaction(async (tx) => {
      const created = await tx.application.create({
        data: {
          userId: ctx.userId,
          lawyerProfileId: profile.id,
          opportunityId,
          coverLetter,
          status: 'SUBMITTED',
          answers: answers.length ? { createMany: { data: answers } } : undefined,
        },
        include: {
          opportunity: { select: { id: true, title: true, office: { select: { name: true } } } },
        },
      });
      await tx.opportunity.update({ where: { id: opportunityId }, data: { applicationCount: { increment: 1 } } });
      return created;
    });
    return apiOk({ data: application, message: 'تم التقديم بنجاح' }, 201);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return apiErr('لقد قدمت على هذه الفرصة بالفعل', 409);
    }
    console.error('[APP] POST error:', error);
    return apiErr('حدث خطأ في التقديم', 500);
  }
}
