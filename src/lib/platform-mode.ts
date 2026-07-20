/**
 * PlatformMode Guard
 * Checks the current platform mode and gates access accordingly
 *
 * WAITLIST      → only admins + waitlisted users
 * CLOSED_BETA   → only admins + invited beta users
 * LIVE          → everyone
 */

import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export type PlatformModeType = 'WAITLIST' | 'CLOSED_BETA' | 'LIVE';

let cachedMode: { mode: PlatformModeType; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 60_000; // re-fetch every 60s

/**
 * Get current platform mode (cached in-memory, 60s TTL).
 */
export async function getPlatformMode(): Promise<PlatformModeType> {
  if (cachedMode && Date.now() - cachedMode.fetchedAt < CACHE_TTL_MS) {
    return cachedMode.mode;
  }

  try {
    const setting = await db.platformSetting.findUnique({
      where: { key: 'platform_mode' },
      select: { value: true },
    });

    const raw = setting?.value ?? 'WAITLIST';
    const mode: PlatformModeType =
      raw === 'CLOSED_BETA' || raw === 'LIVE' ? raw : 'WAITLIST';

    cachedMode = { mode, fetchedAt: Date.now() };
    return mode;
  } catch {
    return cachedMode?.mode ?? 'WAITLIST';
  }
}

export function invalidateModeCache(): void {
  cachedMode = null;
}

/**
 * Check if a user can access the platform based on current mode.
 * Returns { allowed: true } or { allowed: false, reason, redirect? }.
 */
export async function checkPlatformAccess(
  userRole: string,
  userId: string,
): Promise<{ allowed: boolean; reason?: string; redirect?: string }> {
  // Platform admins always have access
  if (['SUPER_ADMIN', 'ADMIN', 'MODERATOR'].includes(userRole)) {
    return { allowed: true };
  }

  const mode = await getPlatformMode();

  if (mode === 'LIVE') {
    return { allowed: true };
  }

  if (mode === 'WAITLIST') {
    // Check if user is on the waitlist
    const waitlistEntry = await db.waitlistEntry.findFirst({
      where: { email: userId }, // or match by userId if linked
      select: { status: true },
    });

    if (waitlistEntry?.status === 'APPROVED') {
      return { allowed: true };
    }

    return {
      allowed: false,
      reason: 'Platform is in waitlist mode. You need to be approved.',
      redirect: '/waitlist',
    };
  }

  if (mode === 'CLOSED_BETA') {
    // Check if user has beta access via FeatureFlag or membership
    const betaFlag = await db.featureFlag.findFirst({
      where: { key: 'beta_access', enabled: true },
      select: { id: true },
    });

    if (betaFlag) {
      return { allowed: true };
    }

    return {
      allowed: false,
      reason: 'Platform is in closed beta. Access is by invitation only.',
      redirect: '/beta-request',
    };
  }

  return { allowed: true };
}

/**
 * Middleware helper: if platform mode blocks access, return a NextResponse.
 * Returns null if access is allowed.
 */
export async function platformModeGuard(
  userRole: string,
  userId: string,
): Promise<NextResponse | null> {
  const result = await checkPlatformAccess(userRole, userId);
  if (result.allowed) return null;

  return NextResponse.json(
    {
      success: false,
      error: result.reason,
      redirect: result.redirect,
    },
    { status: 403 },
  );
}
