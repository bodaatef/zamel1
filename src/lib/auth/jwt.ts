import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'crypto';

export type TokenType = 'access' | 'refresh';

export interface TokenPayload {
  sub: string;
  email: string;
  role: string;
  officeId?: string;
  jti: string;
  type: TokenType;
  iat: number;
  exp: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  refreshExpiresIn: number;
}

export const ACCESS_TOKEN_TTL = 15 * 60;
export const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60;
export const REMEMBERED_REFRESH_TOKEN_TTL = 30 * 24 * 60 * 60;
export const ACCESS_COOKIE = 'za_access';
export const REFRESH_COOKIE = 'za_refresh';

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET must be at least 32 characters in production');
    }
    return 'local-development-only-secret-change-before-deploying';
  }
  return secret;
}

function base64url(data: Buffer | string): string {
  const value = typeof data === 'string' ? Buffer.from(data, 'utf8') : data;
  return value.toString('base64url');
}

function decode(value: string): Buffer {
  return Buffer.from(value, 'base64url');
}

function signature(input: string): Buffer {
  return createHmac('sha256', getSecret()).update(input).digest();
}

function createJWT(
  payload: Omit<TokenPayload, 'iat' | 'exp'>,
  ttlSeconds: number,
): string {
  const now = Math.floor(Date.now() / 1000);
  const encodedHeader = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const encodedPayload = base64url(JSON.stringify({
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  }));
  const encodedSignature = base64url(signature(`${encodedHeader}.${encodedPayload}`));
  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function verifyJWT(token: string, expectedType?: TokenType): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    const header: unknown = JSON.parse(decode(encodedHeader).toString('utf8'));
    if (!isRecord(header) || header.alg !== 'HS256' || header.typ !== 'JWT') return null;

    const actual = decode(encodedSignature);
    const expected = signature(`${encodedHeader}.${encodedPayload}`);
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;

    const payload: unknown = JSON.parse(decode(encodedPayload).toString('utf8'));
    if (!isRecord(payload)) return null;

    const now = Math.floor(Date.now() / 1000);
    const type = payload.type;
    if (
      typeof payload.sub !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.role !== 'string' ||
      typeof payload.jti !== 'string' ||
      (type !== 'access' && type !== 'refresh') ||
      typeof payload.iat !== 'number' ||
      typeof payload.exp !== 'number' ||
      payload.exp <= now ||
      payload.iat > now + 60 ||
      (payload.officeId !== undefined && typeof payload.officeId !== 'string') ||
      (expectedType !== undefined && type !== expectedType)
    ) return null;

    return payload as unknown as TokenPayload;
  } catch {
    return null;
  }
}

export function generateTokenPair(
  userId: string,
  email: string,
  role: string,
  officeId?: string,
  refreshTtlSeconds: number = REFRESH_TOKEN_TTL,
): TokenPair {
  const common = { sub: userId, email, role, officeId };
  return {
    accessToken: createJWT({
      ...common,
      jti: randomBytes(24).toString('hex'),
      type: 'access',
    }, ACCESS_TOKEN_TTL),
    refreshToken: createJWT({
      ...common,
      jti: randomBytes(32).toString('hex'),
      type: 'refresh',
    }, refreshTtlSeconds),
    expiresIn: ACCESS_TOKEN_TTL,
    refreshExpiresIn: refreshTtlSeconds,
  };
}

export function refreshTokens(
  oldRefreshToken: string,
  refreshTtlSeconds: number = REFRESH_TOKEN_TTL,
): TokenPair | null {
  const payload = verifyJWT(oldRefreshToken, 'refresh');
  if (!payload) return null;
  return generateTokenPair(
    payload.sub,
    payload.email,
    payload.role,
    payload.officeId,
    refreshTtlSeconds,
  );
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function setAuthCookies(
  response: Response,
  tokens: TokenPair,
  rememberMe: boolean = false,
): void {
  const secure = process.env.NODE_ENV === 'production' ? 'Secure; ' : '';
  const refreshMaxAge = Math.min(
    tokens.refreshExpiresIn,
    rememberMe ? REMEMBERED_REFRESH_TOKEN_TTL : REFRESH_TOKEN_TTL,
  );
  response.headers.append(
    'Set-Cookie',
    `${ACCESS_COOKIE}=${tokens.accessToken}; Path=/; ${secure}SameSite=Lax; HttpOnly; Max-Age=${tokens.expiresIn}`,
  );
  response.headers.append(
    'Set-Cookie',
    `${REFRESH_COOKIE}=${tokens.refreshToken}; Path=/; ${secure}SameSite=Lax; HttpOnly; Max-Age=${refreshMaxAge}`,
  );
}

export function clearAuthCookies(): string[] {
  const secure = process.env.NODE_ENV === 'production' ? 'Secure; ' : '';
  return [
    `${ACCESS_COOKIE}=; Path=/; ${secure}SameSite=Lax; HttpOnly; Max-Age=0`,
    `${REFRESH_COOKIE}=; Path=/; ${secure}SameSite=Lax; HttpOnly; Max-Age=0`,
  ];
}

function cookie(request: Request, name: string): string | null {
  const header = request.headers.get('cookie') ?? '';
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return header.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]+)`))?.[1] ?? null;
}

export function extractToken(request: Request): string | null {
  const authorization = request.headers.get('authorization');
  if (authorization?.startsWith('Bearer ')) {
    return authorization.slice(7).trim() || null;
  }
  return cookie(request, ACCESS_COOKIE);
}

export function extractRefreshToken(request: Request): string | null {
  return cookie(request, REFRESH_COOKIE);
}
