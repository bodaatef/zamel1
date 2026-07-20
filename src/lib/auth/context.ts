/**
 * Request Context Helpers
 * Extracts authenticated user from middleware headers and validates permissions
 *
 * Usage in API route handlers:
 *   const ctx = await getRequestContext(request);
 *   if (!ctx) return unauthorizedResponse();
 *   if (!hasPermission(ctx.role, Permission.OPPORTUNITY_CREATE)) return forbiddenResponse();
 */

import { NextRequest } from 'next/server';
import { verifyJWT, extractToken } from '@/lib/auth/jwt';
import { db } from '@/lib/db';
import { hasPermission, type PermissionType } from '@/lib/auth/security';

export interface RequestContext {
  userId: string;
  email: string;
  role: string;
  officeId: string | null;   // primary office from JWT
  membershipId: string | null;
  isPlatformAdmin: boolean;
}

/**
 * Build request context from the request.
 * Prefers x-user-* headers set by middleware (fast path),
 * falls back to JWT verification (edge cases / direct API calls).
 */
export async function getRequestContext(request: NextRequest): Promise<RequestContext | null> {
  // Fast path: headers set by middleware
  const headerUserId = request.headers.get('x-user-id');
  const headerUserRole = request.headers.get('x-user-role');
  const headerUserEmail = request.headers.get('x-user-email');
  const headerOfficeId = request.headers.get('x-office-id');

  if (headerUserId && headerUserRole && headerUserEmail) {
    const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'].includes(headerUserRole);
    return {
      userId: headerUserId,
      email: headerUserEmail,
      role: headerUserRole,
      officeId: headerOfficeId,
      membershipId: null, // populated below only if needed
      isPlatformAdmin: isAdmin,
    };
  }

  // Fallback: verify JWT directly
  const token = extractToken(request);
  if (!token) return null;
  const payload = verifyJWT(token);
  if (!payload) return null;

  const isAdmin = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'].includes(payload.role);
  return {
    userId: payload.sub,
    email: payload.email,
    role: payload.role,
    officeId: payload.officeId ?? null,
    membershipId: null,
    isPlatformAdmin: isAdmin,
  };
}

/**
 * Verify the user has an active, verified membership in the specified office.
 * Returns the membership record (with officeId) or null.
 *
 * IMPORTANT: Always call this for office-scoped operations.
 * Never trust officeId from the request body — always derive it from membership.
 */
export async function verifyOfficeMembership(
  userId: string,
  officeId: string,
): Promise<{ membershipId: string; officeId: string; role: string } | null> {
  const membership = await db.officeMember.findFirst({
    where: {
      userId,
      officeId,
      status: 'ACTIVE',
    },
    select: {
      id: true,
      officeId: true,
      role: true,
    },
  });

  return membership;
}

/**
 * Get the user's first active office membership.
 * Used when the user has not explicitly selected an office context.
 */
export async function getDefaultOfficeMembership(
  userId: string,
): Promise<{ membershipId: string; officeId: string; role: string } | null> {
  const membership = await db.officeMember.findFirst({
    where: {
      userId,
      status: 'ACTIVE',
    },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      officeId: true,
      role: true,
    },
  });

  return membership;
}

/**
 * Check if the user has a specific permission.
 */
export function checkPermission(role: string, permission: PermissionType): boolean {
  return hasPermission(role as any, permission);
}

/**
 * Require a specific permission — returns null if OK, or an error Response.
 */
export function requirePermission(
  role: string,
  permission: PermissionType,
): NextResponse | null {
  if (hasPermission(role as any, permission)) return null;
  return NextResponse.json(
    { success: false, error: 'Insufficient permissions', required: permission },
    { status: 403 },
  );
}

// Re-export NextResponse for convenience
import { NextResponse } from 'next/server';
