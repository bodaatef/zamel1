import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getRequestContext, verifyOfficeMembership } from '@/lib/auth/context';
import { apiErr, apiOk } from '@/lib/api-helpers';
export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request); if (!ctx?.officeId) return apiErr('غير مصرح', 403);
    if (!await verifyOfficeMembership(ctx.userId, ctx.officeId)) return apiErr('غير مصرح', 403);
    const subscription = await db.subscription.findUnique({ where: { officeId: ctx.officeId }, include: { plan: { include: { entitlements: true } }, usage: { orderBy: { periodStart: 'desc' } } } });
    return apiOk({ data: subscription });
  } catch (error) { console.error('[SUBSCRIPTION] GET error:', error); return apiErr('تعذر تحميل الاشتراك', 500); }
}
