import { db } from '@/lib/db';

export async function getOfficeEntitlements(officeId: string): Promise<Record<string, string>> {
  const subscription = await db.subscription.findUnique({
    where: { officeId },
    select: {
      status: true, endDate: true, trialEndsAt: true,
      plan: { select: { entitlements: { select: { key: true, value: true } } } },
    },
  });
  if (!subscription || !['ACTIVE', 'TRIALING'].includes(subscription.status)) return {};
  const now = new Date();
  if (subscription.status === 'ACTIVE' && subscription.endDate && subscription.endDate < now) return {};
  if (subscription.status === 'TRIALING' && subscription.trialEndsAt && subscription.trialEndsAt < now) return {};
  return Object.fromEntries(subscription.plan.entitlements.map((item) => [item.key, item.value]));
}

export function entitlementEnabled(entitlements: Record<string, string>, key: string): boolean {
  return ['true', '1', 'yes', 'enabled', 'unlimited'].includes((entitlements[key] ?? '').toLowerCase());
}


export function entitlementLimit(entitlements: Record<string, string>, key: string): number | null {
  const raw = (entitlements[key] ?? '').trim().toLowerCase();
  if (raw === 'unlimited') return Number.POSITIVE_INFINITY;
  const value = Number(raw);
  return Number.isInteger(value) && value >= 0 ? value : null;
}
