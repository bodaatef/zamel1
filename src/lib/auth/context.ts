import { UserRole } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { extractToken, hashToken, verifyJWT } from '@/lib/auth/jwt';
import { hasPermission, isAdminRole, isOfficeRole, type PermissionType } from '@/lib/auth/security';

export interface RequestContext {
  userId: string;
  email: string;
  role: UserRole;
  officeId: string | null;
  membershipId: string | null;
  isPlatformAdmin: boolean;
}

export async function getRequestContext(request: NextRequest): Promise<RequestContext | null> {
  const token = extractToken(request);
  if (!token) return null;
  const payload = verifyJWT(token, 'access');
  if (!payload) return null;

  const session = await db.session.findFirst({
    where: {
      userId: payload.sub,
      token: hashToken(token),
      isActive: true,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
    select: { id: true },
  });
  if (!session) return null;

  const user = await db.user.findFirst({
    where: {
      id: payload.sub,
      isActive: true,
      status: 'ACTIVE',
      deletedAt: null,
    },
    select: { id: true, email: true, role: true },
  });
  if (!user) return null;

  let membership: { id: string; officeId: string; role: UserRole } | null = null;
  if (payload.officeId) {
    membership = await db.officeMember.findFirst({
      where: {
        userId: user.id,
        officeId: payload.officeId,
        status: 'ACTIVE',
        office: { isActive: true, deletedAt: null },
      },
      select: { id: true, officeId: true, role: true },
    });
  }

  if (!membership && isOfficeRole(user.role)) {
    membership = await db.officeMember.findFirst({
      where: {
        userId: user.id,
        status: 'ACTIVE',
        office: { isActive: true, deletedAt: null },
      },
      orderBy: { createdAt: 'asc' },
      select: { id: true, officeId: true, role: true },
    });
  }

  return {
    userId: user.id,
    email: user.email,
    role: membership && !isAdminRole(user.role) ? membership.role : user.role,
    officeId: membership?.officeId ?? null,
    membershipId: membership?.id ?? null,
    isPlatformAdmin: isAdminRole(user.role),
  };
}

export async function verifyOfficeMembership(
  userId: string,
  officeId: string,
): Promise<{ membershipId: string; officeId: string; role: UserRole } | null> {
  const membership = await db.officeMember.findFirst({
    where: {
      userId,
      officeId,
      status: 'ACTIVE',
      office: { isActive: true, deletedAt: null },
    },
    select: { id: true, officeId: true, role: true },
  });
  return membership
    ? { membershipId: membership.id, officeId: membership.officeId, role: membership.role }
    : null;
}

export async function getDefaultOfficeMembership(
  userId: string,
): Promise<{ membershipId: string; officeId: string; role: UserRole } | null> {
  const membership = await db.officeMember.findFirst({
    where: {
      userId,
      status: 'ACTIVE',
      office: { isActive: true, deletedAt: null },
    },
    orderBy: { createdAt: 'asc' },
    select: { id: true, officeId: true, role: true },
  });
  return membership
    ? { membershipId: membership.id, officeId: membership.officeId, role: membership.role }
    : null;
}

export function checkPermission(role: string, permission: PermissionType): boolean {
  return hasPermission(role, permission);
}

export function requirePermission(role: string, permission: PermissionType): NextResponse | null {
  return hasPermission(role, permission)
    ? null
    : NextResponse.json(
        { success: false, error: 'Insufficient permissions', required: permission },
        { status: 403 },
      );
}


export async function requireVerifiedEmail(userId: string): Promise<NextResponse | null> {
  const setting = await db.platformSetting.findFirst({
    where: { key: { in: ['REQUIRE_EMAIL_VERIFICATION', 'require_email_verification'] } },
    select: { value: true },
  });
  if (setting?.value !== 'true') return null;
  const user = await db.user.findUnique({ where: { id: userId }, select: { emailVerified: true } });
  return user?.emailVerified ? null : NextResponse.json({ success: false, error: 'يجب تأكيد البريد الإلكتروني أولاً' }, { status: 403 });
}
