import { db } from '@/lib/db';
import { NextResponse } from 'next/server';
import { isAdminRole } from '@/lib/auth/security';

export type PlatformModeType = 'WAITLIST' | 'CLOSED_BETA' | 'LIVE';
let cachedMode: { mode: PlatformModeType; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 60_000;

function parseList(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export async function getPlatformMode(): Promise<PlatformModeType> {
  if (cachedMode && Date.now() - cachedMode.fetchedAt < CACHE_TTL_MS) return cachedMode.mode;
  try {
    const setting = await db.platformSetting.findFirst({
      where: { key: { in: ['PLATFORM_MODE', 'platform_mode'] } },
      select: { value: true },
    });
    const value = setting?.value;
    const mode: PlatformModeType = value === 'LIVE' || value === 'CLOSED_BETA' ? value : 'WAITLIST';
    cachedMode = { mode, fetchedAt: Date.now() };
    return mode;
  } catch {
    return cachedMode?.mode ?? 'WAITLIST';
  }
}

export function invalidateModeCache(): void {
  cachedMode = null;
}

export async function checkPlatformAccess(
  userRole: string,
  userId: string,
): Promise<{ allowed: boolean; reason?: string; redirect?: string }> {
  if (isAdminRole(userRole)) return { allowed: true };
  const mode = await getPlatformMode();
  if (mode === 'LIVE') return { allowed: true };

  const user = await db.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!user) return { allowed: false, reason: 'User not found', redirect: '/auth/login' };

  if (mode === 'WAITLIST') {
    const entry = await db.waitlistEntry.findUnique({
      where: { email: user.email },
      select: { invitedAt: true, convertedUserId: true },
    });
    if (entry?.convertedUserId === userId || entry?.invitedAt) return { allowed: true };
    return {
      allowed: false,
      reason: 'Platform is in waitlist mode. Approval is required.',
      redirect: '/waitlist',
    };
  }

  const flag = await db.featureFlag.findFirst({
    where: { key: { in: ['BETA_ACCESS', 'beta_access'] }, isEnabled: true },
    select: { allowedRoles: true, allowedUserIds: true },
  });
  if (flag) {
    const roles = parseList(flag.allowedRoles);
    const users = parseList(flag.allowedUserIds);
    if (roles.includes(userRole) || users.includes(userId)) return { allowed: true };
  }
  return {
    allowed: false,
    reason: 'Platform is in closed beta. Access is by invitation only.',
    redirect: '/beta-request',
  };
}

export async function platformModeGuard(userRole: string, userId: string): Promise<NextResponse | null> {
  const result = await checkPlatformAccess(userRole, userId);
  return result.allowed
    ? null
    : NextResponse.json({ success: false, error: result.reason, redirect: result.redirect }, { status: 403 });
}
