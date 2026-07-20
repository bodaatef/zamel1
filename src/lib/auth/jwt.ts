/**
 * JWT Authentication — Server-Side Only
 * مصادقة JWT — فقط من الخادم
 *
 * Access token: 15 min, httpOnly cookie
 * Refresh token: 7 days, httpOnly cookie, rotated on refresh
 */

import { createHmac, randomBytes } from 'crypto';

// ==================== TYPES ====================

export interface TokenPayload {
  sub: string;      // userId
  email: string;
  role: string;
  officeId?: string; // current active office context
  jti: string;       // unique token id (for revocation)
  iat: number;
  exp: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // seconds until access expiry
}

// ==================== CONFIG ====================

const ACCESS_TOKEN_TTL = 15 * 60;           // 15 minutes
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET must be at least 32 characters in production');
    }
    console.warn('[AUTH] Using dev-only JWT_SECRET. Set JWT_SECRET in production!');
    return 'dev-only-jwt-secret-replace-in-production-2024!!';
  }
  return secret;
}

// ==================== SIGNING ====================

function base64url(data: Buffer | string): string {
  const buf = typeof data === 'string' ? Buffer.from(data) : data;
  return buf.toString('base64url');
}

function base64urlDecode(str: string): Buffer {
  return Buffer.from(str, 'base64url');
}

function hmacSign(headerPayload: string, secret: string): string {
  return base64url(createHmac('sha256', secret).update(headerPayload).digest());
}

function createJWT(payload: Record<string, unknown>, ttlSeconds: number): string {
  const secret = getSecret();
  const now = Math.floor(Date.now() / 1000);

  const header = { alg: 'HS256', typ: 'JWT' };
  const body = { ...payload, iat: now, exp: now + ttlSeconds };

  const encodedHeader = base64url(JSON.stringify(header));
  const encodedPayload = base64url(JSON.stringify(body));
  const signature = hmacSign(`${encodedHeader}.${encodedPayload}`, secret);

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export function verifyJWT(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;
    const secret = getSecret();
    const expected = hmacSign(`${encodedHeader}.${encodedPayload}`, secret);

    // Constant-time comparison
    if (signature.length !== expected.length) return null;
    let mismatch = 0;
    for (let i = 0; i < signature.length; i++) {
      mismatch |= signature.charCodeAt(i) ^ expected.charCodeAt(i);
    }
    if (mismatch !== 0) return null;

    const payload = JSON.parse(base64urlDecode(encodedPayload).toString());

    if (typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    if (typeof payload.sub !== 'string') return null;

    return payload as TokenPayload;
  } catch {
    return null;
  }
}

// ==================== TOKEN PAIR ====================

export function generateTokenPair(
  userId: string,
  email: string,
  role: string,
  officeId?: string,
): TokenPair {
  const jti = randomBytes(16).toString('hex');

  const accessToken = createJWT(
    { sub: userId, email, role, officeId, jti, type: 'access' },
    ACCESS_TOKEN_TTL,
  );

  const refreshToken = createJWT(
    { sub: userId, email, role, officeId, jti, type: 'refresh' },
    REFRESH_TOKEN_TTL,
  );

  return { accessToken, refreshToken, expiresIn: ACCESS_TOKEN_TTL };
}

export function refreshTokens(
  oldRefreshToken: string,
): TokenPair | null {
  const payload = verifyJWT(oldRefreshToken);
  if (!payload) return null;

  // Decode the raw payload to check type
  try {
    const parts = oldRefreshToken.split('.');
    const body = JSON.parse(base64urlDecode(parts[1]).toString());
    if (body.type !== 'refresh') return null;
  } catch {
    return null;
  }

  return generateTokenPair(payload.sub, payload.email, payload.role, payload.officeId);
}

// ==================== COOKIE HELPERS ====================

export const ACCESS_COOKIE = 'za_access';
export const REFRESH_COOKIE = 'za_refresh';

export function setAuthCookies(
  response: Response,
  tokens: TokenPair,
  rememberMe: boolean = false,
): void {
  const isProd = process.env.NODE_ENV === 'production';
  const cookieBase = `${ACCESS_COOKIE}=${tokens.accessToken}; Path=/; ${isProd ? 'Secure; ' : ''}SameSite=Lax; HttpOnly; Max-Age=${tokens.expiresIn}`;

  const refreshMaxAge = rememberMe ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60;
  const refreshCookie = `${REFRESH_COOKIE}=${tokens.refreshToken}; Path=/; ${isProd ? 'Secure; ' : ''}SameSite=Lax; HttpOnly; Max-Age=${refreshMaxAge}`;

  const existingHeaders = new Headers(response.headers);
  existingHeaders.append('Set-Cookie', cookieBase);
  existingHeaders.append('Set-Cookie', refreshCookie);

  // Return new response with updated headers
  // (caller should use this approach, or we set on NextResponse)
  // This is a helper — actual header setting happens in route handlers
}

export function clearAuthCookies(): string[] {
  const isProd = process.env.NODE_ENV === 'production';
  return [
    `${ACCESS_COOKIE}=; Path=/; ${isProd ? 'Secure; ' : ''}SameSite=Lax; HttpOnly; Max-Age=0`,
    `${REFRESH_COOKIE}=; Path=/; ${isProd ? 'Secure; ' : ''}SameSite=Lax; HttpOnly; Max-Age=0`,
  ];
}

/**
 * Extract access token from request cookies or Authorization header
 */
export function extractToken(request: Request): string | null {
  // 1. Check Authorization header
  const auth = request.headers.get('authorization');
  if (auth?.startsWith('Bearer ')) return auth.slice(7);

  // 2. Check cookies
  const cookieHeader = request.headers.get('cookie') ?? '';
  const match = cookieHeader.match(new RegExp(`${ACCESS_COOKIE}=([^;]+)`));
  return match?.[1] ?? null;
}

export function extractRefreshToken(request: Request): string | null {
  const cookieHeader = request.headers.get('cookie') ?? '';
  const match = cookieHeader.match(new RegExp(`${REFRESH_COOKIE}=([^;]+)`));
  return match?.[1] ?? null;
}
