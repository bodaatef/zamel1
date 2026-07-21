import { Prisma, ReportStatus, ReportType } from '@prisma/client';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext } from '@/lib/auth/context';
import { apiErr, apiOk, apiPaginated, parsePagination } from '@/lib/api-helpers';
import { Permission, hasPermission } from '@/lib/auth/security';

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx || !hasPermission(ctx.role, Permission.REPORT_READ)) return apiErr('غير مصرح', 403);
    const { searchParams } = new URL(request.url);
    const { page, limit, skip } = parsePagination(searchParams);
    const where: Prisma.ReportWhereInput = {};
    const status = searchParams.get('status');
    if (status && Object.values(ReportStatus).includes(status as ReportStatus)) where.status = status as ReportStatus;
    const type = searchParams.get('type');
    if (type && Object.values(ReportType).includes(type as ReportType)) where.type = type as ReportType;
    const [items, total] = await Promise.all([
      db.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          reporterUser: { select: { id: true, name: true } },
          reportedUser: { select: { id: true, name: true } },
        },
      }),
      db.report.count({ where }),
    ]);
    return apiPaginated(items, total, page, limit);
  } catch (error) {
    console.error('[REPORTS] GET error:', error);
    return apiErr('تعذر تحميل البلاغات', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return apiErr('بيانات الطلب غير صحيحة', 400);
    const data = body as Record<string, unknown>;
    if (typeof data.type !== 'string' || !Object.values(ReportType).includes(data.type as ReportType)) return apiErr('نوع البلاغ غير صالح', 422);
    const subject = typeof data.subject === 'string' ? data.subject.trim() : '';
    const description = typeof data.description === 'string' ? data.description.trim() : '';
    if (subject.length < 5 || subject.length > 200 || description.length < 10 || description.length > 5000) return apiErr('عنوان أو وصف البلاغ غير صالح', 422);
    if (data.reportedUserId === ctx.userId) return apiErr('لا يمكنك الإبلاغ عن حسابك', 409);
    const report = await db.report.create({
      data: {
        reporterUserId: ctx.userId,
        reportedUserId: typeof data.reportedUserId === 'string' ? data.reportedUserId : null,
        type: data.type as ReportType,
        subject,
        description,
        subjectType: typeof data.subjectType === 'string' ? data.subjectType.slice(0, 100) : null,
        subjectId: typeof data.subjectId === 'string' ? data.subjectId.slice(0, 100) : null,
      },
      select: { id: true, status: true, createdAt: true },
    });
    return apiOk({ data: report, message: 'تم إرسال البلاغ للمراجعة' }, 201);
  } catch (error) {
    console.error('[REPORTS] POST error:', error);
    return apiErr('تعذر إرسال البلاغ', 500);
  }
}
