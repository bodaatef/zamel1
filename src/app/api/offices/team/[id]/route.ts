import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, verifyOfficeMembership } from '@/lib/auth/context';
import { apiOk, apiErr } from '@/lib/api-helpers';
import { Permission, hasPermission } from '@/lib/auth/security';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    if (!ctx.officeId || !hasPermission(ctx.role, Permission.OFFICE_READ)) return apiErr('غير مصرح', 403);
    const membership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
    if (!membership) return apiErr('غير مصرح', 403);
    const member = await db.officeMember.findUnique({
      where: { id },
      select: { id: true, officeId: true, role: true, status: true, title: true, joinedAt: true, user: { select: { id: true, name: true, email: true, avatarUrl: true, lastLoginAt: true } } },
    });
    if (!member || member.officeId !== ctx.officeId) return apiErr('العضو غير موجود', 404);
    return apiOk({ data: member });
  } catch (error) { console.error('[TEAM_ID] GET error:', error); return apiErr('تعذر تحميل بيانات العضو', 500); }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);
    if (!ctx.officeId || !hasPermission(ctx.role, Permission.OFFICE_MANAGE)) return apiErr('غير مصرح', 403);
    const ownMembership = await verifyOfficeMembership(ctx.userId, ctx.officeId);
    if (ownMembership?.role !== 'OFFICE_OWNER') return apiErr('إدارة الفريق متاحة لمالك المكتب', 403);
    const member = await db.officeMember.findUnique({
      where: { id },
      select: { id: true, officeId: true, role: true, userId: true },
    });
    if (!member) return apiErr('العضو غير موجود', 404);
    if (member.officeId !== ctx.officeId) return apiErr('غير مصرح', 403);
    if (member.userId === ctx.userId) return apiErr('لا يمكنك إزالة نفسك من الفريق', 409);
    if (member.role === 'OFFICE_OWNER') {
      const activeOwners = await db.officeMember.count({ where: { officeId: ctx.officeId, role: 'OFFICE_OWNER', status: 'ACTIVE' } });
      if (activeOwners <= 1) return apiErr('لا يمكن إزالة آخر مالك في المكتب', 409);
    }
    await db.$transaction(async (tx) => {
      await tx.officeMember.update({ where: { id }, data: { status: 'INACTIVE' } });
      await tx.auditLog.create({ data: { userId: ctx.userId, officeId: ctx.officeId, action: 'OFFICE_TEAM_MEMBER_REMOVED', entityType: 'OfficeMember', entityId: id, newValue: JSON.stringify({ role: member.role, userId: member.userId }) } });
    });
    return apiOk({ message: 'تمت إزالة العضو من الفريق بنجاح' });
  } catch (error) { console.error('[TEAM_ID] DELETE error:', error); return apiErr('تعذر إزالة العضو', 500); }
}
