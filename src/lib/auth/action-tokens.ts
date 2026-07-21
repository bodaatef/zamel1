import { createHash, randomBytes } from 'crypto';
import { VerificationCodeType } from '@prisma/client';
import { db } from '@/lib/db';

export function hashActionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function issueActionToken(userId: string, type: VerificationCodeType, ttlMinutes: number) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + ttlMinutes * 60_000);
  await db.verificationCode.upsert({
    where: { userId_type: { userId, type } },
    update: { code: hashActionToken(token), expiresAt, attempts: 0, verifiedAt: null, usedAt: null },
    create: { userId, type, code: hashActionToken(token), expiresAt },
  });
  return { token, expiresAt };
}
