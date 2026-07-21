import { NextRequest } from 'next/server';
import { Prisma, UserRole } from '@prisma/client';
import { db } from '@/lib/db';
import { getRequestContext, verifyOfficeMembership } from '@/lib/auth/context';
import { apiErr, apiOk } from '@/lib/api-helpers';
import { Permission, hasPermission, validateEmail } from '@/lib/auth/security';
import { entitlementLimit, getOfficeEntitlements } from '@/lib/entitlements';

const TEAM_ROLES = [UserRole.OFFICE_RECRUITER, UserRole.OFFICE_REVIEWER] as const;
export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx?.officeId || !hasPermission(ctx.role, Permission.OFFICE_READ)) return apiErr('غير مصرح', 403);
    const membership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
    if (!membership) return apiErr('غير مصرح', 403);
    const items = await db.officeMember.findMany({ where: { officeId: ctx.officeId }, orderBy: { joinedAt: 'asc' }, select: { id: true, role: true, status: true, title: true, joinedAt: true, user: { select: { id: true, name: true, email: true, avatarUrl: true, lastLoginAt: true } } } });
    return apiOk({ data: items });
  } catch (error) { console.error('[TEAM] GET error:', error); return apiErr('تعذر تحميل الفريق', 500); }
}
export async function POST(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx?.officeId || !hasPermission(ctx.role, Permission.OFFICE_MANAGE)) return apiErr('غير مصرح', 403);
    const ownMembership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
    if (ownMembership?.role !== 'OFFICE_OWNER') return apiErr('إدارة الفريق متاحة لمالك المكتب', 403);
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return apiErr('بيانات غير صحيحة', 400);
    const input = body as Record<string, unknown>;
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const role = input.role as UserRole;
    if (!validateEmail(email) || !TEAM_ROLES.includes(role as typeof TEAM_ROLES[number])) return apiErr('البريد أو الدور غير صالح', 422);
    const entitlements = await getOfficeEntitlements(ctx.officeId);
    const teamLimit = entitlementLimit(entitlements, 'TEAM_MEMBERS_LIMIT');
    if (teamLimit === null) return apiErr('لا يوجد اشتراك نشط للمكتب', 403);
    const currentTeamSize = await db.officeMember.count({ where: { officeId: ctx.officeId, status: 'ACTIVE' } });
    if (currentTeamSize >= teamLimit) return apiErr('تم بلوغ حد أعضاء الفريق في الخطة الحالية', 409);
    const user = await db.user.findFirst({ where: { email, isActive: true, deletedAt: null }, select: { id: true, role: true } });
    if (!user) return apiErr('يجب أن ينشئ المستخدم حساباً في زميل أولاً', 404);
    if (['SUPER_ADMIN','ADMIN','MODERATOR','SUPPORT_AGENT'].includes(user.role)) return apiErr('لا يمكن إضافة حساب إداري لفريق المكتب', 409);
    const member = await db.$transaction(async (tx) => {
      const value = await tx.officeMember.upsert({
        where: { officeId_userId: { officeId: ctx.officeId!, userId: user.id } },
        update: { role, status: 'ACTIVE', title: typeof input.title === 'string' ? input.title.trim().slice(0, 100) || null : null },
        create: { officeId: ctx.officeId!, userId: user.id, role, status: 'ACTIVE', title: typeof input.title === 'string' ? input.title.trim().slice(0, 100) || null : null },
        select: { id: true, role: true, status: true },
      });
      await tx.auditLog.create({ data: { userId: ctx.userId, officeId: ctx.officeId, action: 'OFFICE_TEAM_MEMBER_UPSERT', entityType: 'OfficeMember', entityId: value.id, newValue: JSON.stringify({ role, email }) } });
      return value;
    });
    return apiOk({ data: member, message: 'تمت إضافة عضو الفريق' }, 201);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return apiErr('المستخدم عضو بالفعل', 409);
    console.error('[TEAM] POST error:', error); return apiErr('تعذر إضافة عضو الفريق', 500);
  }
}
