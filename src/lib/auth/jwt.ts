/**
 * JWT Authentication Utilities
 * أدوات المصادقة باستخدام JSON Web Tokens
 */

import { SECURITY_CONFIG, generateSecureToken } from './security';

// ==================== TYPES ====================

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  sessionId?: string;
  rememberMe?: boolean;
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// ==================== JWT UTILITIES (Client-side compatible) ====================

/**
 * Simple Base64URL encoding (works in browser without Buffer)
 */
function base64UrlEncode(str: string): string {
  const base64 = btoa(unescape(encodeURIComponent(str)));
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Simple Base64URL decoding
 */
function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return decodeURIComponent(escape(atob(base64)));
}

/**
 * Create a simple HMAC-SHA256 hash (for demo purposes)
 * In production, use proper crypto library
 */
async function createHMACSHA256(message: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const messageData = encoder.encode(message);
  
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageData);
  return Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Create JWT Token (simplified version for client-side)
 * Note: In production, tokens should be created server-side only
 */
export async function createToken(payload: JWTPayload, secret: string, expiry: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  
  // Calculate expiration
  let exp = now + 86400; // Default 24 hours
  if (expiry.endsWith('d')) {
    exp = now + parseInt(expiry) * 86400;
  } else if (expiry.endsWith('h')) {
    exp = now + parseInt(expiry) * 3600;
  } else if (expiry.endsWith('m')) {
    exp = now + parseInt(expiry) * 60;
  }

  const header = {
    alg: 'HS256',
    typ: 'JWT',
  };

  const tokenPayload = {
    ...payload,
    iat: now,
    exp,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(tokenPayload));
  
  const signature = await createHMACSHA256(`${encodedHeader}.${encodedPayload}`, secret);

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

/**
 * Decode JWT Token without verification (for reading payload)
 */
export function decodeToken(token: string): JWTPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const payload = JSON.parse(base64UrlDecode(parts[1]));
    
    // Check expiration
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Token expired
    }

    return payload as JWTPayload;
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
}

/**
 * Verify JWT Token signature
 */
export async function verifyToken(token: string, secret: string): Promise<JWTPayload | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;

    // Recreate expected signature
    const expectedSignature = await createHMACSHA256(
      `${encodedHeader}.${encodedPayload}`,
      secret
    );

    // Compare signatures (timing-safe comparison would be better)
    if (signature !== expectedSignature) {
      return null; // Invalid signature
    }

    const payload = JSON.parse(base64UrlDecode(encodedPayload));

    // Check expiration
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Token expired
    }

    // Check issued at
    if (payload.iat && payload.iat > Math.floor(Date.now() / 1000) + 60) {
      return null; // Token issued in the future
    }

    return payload as JWTPayload;
  } catch (error) {
    console.error('Error verifying token:', error);
    return null;
  }
}

/**
 * Generate auth tokens pair
 */
export async function generateAuthTokens(payload: JWTPayload): Promise<AuthTokens> {
  const { jwt } = SECURITY_CONFIG;

  const [accessToken, refreshToken] = await Promise.all([
    createToken(payload, jwt.secret, jwt.expiresIn),
    createToken(
      { ...payload, type: 'refresh' },
      jwt.secret,
      jwt.refreshExpiry
    ),
  ]);

  return {
    accessToken,
    refreshToken,
    expiresIn: 7 * 24 * 60 * 60, // 7 days in seconds
  };
}

/**
 * Store auth tokens securely
 */
export function storeTokens(tokens: AuthTokens): void {
  if (typeof window === 'undefined') return;

  // Access token in memory (or httpOnly cookie in production)
  localStorage.setItem('zameel_access_token', tokens.accessToken);
  
  // Refresh token with more care
  localStorage.setItem('zameel_refresh_token', tokens.refreshToken);
  localStorage.setItem('zameel_token_expires', String(Date.now() + tokens.expiresIn * 1000));
}

/**
 * Get stored access token
 */
export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('zameel_access_token');
}

/**
 * Get stored refresh token
 */
export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('zameel_refresh_token');
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  const token = getAccessToken();
  if (!token) return false;

  const payload = decodeToken(token);
  return payload !== null;
}

/**
 * Get current user from token
 */
export function getCurrentUser(): JWTPayload | null {
  const token = getAccessToken();
  if (!token) return null;
  return decodeToken(token);
}

/**
 * Clear all auth tokens (logout)
 */
export function clearAuthTokens(): void {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem('zameel_access_token');
  localStorage.removeItem('zameel_refresh_token');
  localStorage.removeItem('zameel_token_expires');
  sessionStorage.removeItem('zameel_csrf_token');
}

/**
 * Generate and store CSRF token
 */
export function getCSRFToken(): string {
  if (typeof window === 'undefined') return '';
  
  let token = sessionStorage.getItem('zameel_csrf_token');
  if (!token) {
    token = generateCSRFToken();
    sessionStorage.setItem('zameel_csrf_token', token);
  }
  return token;
}

function generateCSRFToken(): string {
  return generateSecureToken(64);
}

// Export for use in API routes
export { generateSecureToken };
