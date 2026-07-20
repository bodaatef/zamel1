/**
 * Security Utilities — Crypto, OTP, timing-safe compare
 * أدوات أمان إضافية — تشفير، مقارنة آمنة
 *
 * Password hashing → src/lib/auth/password.ts
 * Sanitization / validation → src/lib/auth/security.ts
 */

import crypto from 'crypto';

// ==================== CRYPTOGRAPHIC GENERATORS ====================

export function generateSecureId(length: number = 24): string {
  return crypto.randomBytes(Math.ceil(length / 2)).toString('hex').slice(0, length);
}

export function generateUUID(): string {
  return crypto.randomUUID();
}

export function generateToken(bytes: number = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function generateOTP(length: number = 6): string {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  const val = crypto.randomBytes(4).readUInt32BE(0) % (max - min + 1) + min;
  return val.toString().padStart(length, '0');
}

// ==================== HMAC ====================

export function generateHMAC(data: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(data).digest('hex');
}

export function verifyHMAC(data: string, signature: string, secret: string): boolean {
  return timingSafeEqual(signature, generateHMAC(data, secret));
}

// ==================== TIMING-SAFE COMPARISON ====================

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(a.padEnd(64, '\0'), 'utf8'),
    Buffer.from(b.padEnd(64, '\0'), 'utf8'),
  );
}

// ==================== SQL INJECTION DETECTION ====================

export function detectSQLInjection(input: string): boolean {
  const patterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE|TRUNCATE)\b)/gi,
    /(--|#|\/\*)/,
    /;\s*(SELECT|INSERT|UPDATE|DELETE)/gi,
  ];
  return patterns.some(p => p.test(input));
}

// ==================== MASKING ====================

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain || local.length <= 2) return '*'.repeat(email.length);
  return `${local[0]}${'*'.repeat(local.length - 2)}${local[local.length - 1]}@${domain}`;
}

export function maskPhone(phone: string): string {
  if (phone.length < 6) return '*'.repeat(phone.length);
  return phone.slice(0, 3) + '*'.repeat(phone.length - 6) + phone.slice(-3);
}
