import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const r = (p: string) => readFileSync(resolve(__dirname, '..', p), 'utf-8');

const LOGIN_PAGE = r('src/app/auth/login/page.tsx');
const REGISTER_PAGE = r('src/app/auth/register/page.tsx');
const FORGOT_PAGE = r('src/app/auth/forgot-password/page.tsx');
const FORGOT_API = r('src/app/api/auth/forgot-password/route.ts');
const AUTH_API = r('src/app/api/auth/route.ts');
const JWT_TS = r('src/lib/auth/jwt.ts');
const SIDEBAR = r('src/components/dashboard/sidebar.tsx');
const MIDDLEWARE = r('src/middleware.ts');
const AUTH_CLIENT = r('src/lib/auth-client.ts');

describe('Forgot password route', () => {
  it('page exists and is not a 404 placeholder', () => {
    expect(FORGOT_PAGE).toContain('نسيت كلمة المرور');
    expect(FORGOT_PAGE).toContain('api/auth/forgot-password');
    expect(FORGOT_PAGE).not.toContain('قيد التطوير');
  });

  it('API route exists and handles POST', () => {
    expect(FORGOT_API).toContain('export async function POST');
    expect(FORGOT_API).toContain('verificationCode');
    expect(FORGOT_API).toContain('PASSWORD_RESET');
  });

  it('middleware whitelists forgot-password route as public', () => {
    expect(MIDDLEWARE).toContain('/auth/forgot-password');
  });
});

describe('Logout clears sensitive auth state', () => {
  it('sidebar logout calls DELETE /api/auth then redirects', () => {
    expect(SIDEBAR).toContain('method: "DELETE"');
    expect(SIDEBAR).toContain('/auth/login');
    expect(SIDEBAR).toContain('تسجيل الخروج');
  });

  it('DELETE handler clears both auth cookies', () => {
    expect(AUTH_API).toContain('export async function DELETE');
    expect(JWT_TS).toContain('ACCESS_COOKIE');
    expect(JWT_TS).toContain('REFRESH_COOKIE');
    expect(AUTH_API).toContain('ACCESS_COOKIE');
    expect(AUTH_API).toContain('REFRESH_COOKIE');
  });

  it('clearAuthCookies sets maxAge=0', () => {
    expect(JWT_TS).toContain('Max-Age=0');
  });

  it('auth-client provides logout helper', () => {
    expect(AUTH_CLIENT).toContain('export async function logout');
    expect(AUTH_CLIENT).toContain('method: "DELETE"');
  });
});

describe('Password never stored client-side', () => {
  it('login page has no localStorage usage', () => {
    expect(LOGIN_PAGE).not.toContain('localStorage');
  });

  it('login page has no sessionStorage usage', () => {
    expect(LOGIN_PAGE).not.toContain('sessionStorage');
  });

  it('login page has no cookie write for password', () => {
    expect(LOGIN_PAGE).not.toMatch(/document\.cookie.*password/i);
  });

  it('auth-client has no password storage', () => {
    expect(AUTH_CLIENT).not.toContain('password');
  });

  it('login form autoComplete is off to prevent browser autofill', () => {
    expect(LOGIN_PAGE).toContain('autoComplete="off"');
  });
});

describe('Autocomplete attributes', () => {
  it('login email input has autoComplete="username"', () => {
    expect(LOGIN_PAGE).toContain('autoComplete="username"');
  });

  it('login password input has autoComplete="current-password"', () => {
    expect(LOGIN_PAGE).toContain('autoComplete="current-password"');
  });

  it('register email input has autoComplete="username"', () => {
    expect(REGISTER_PAGE).toContain('autoComplete="username"');
  });

  it('register password input has autoComplete="new-password"', () => {
    expect(REGISTER_PAGE).toContain('autoComplete="new-password"');
  });

  it('forgot-password email input has autoComplete="username"', () => {
    expect(FORGOT_PAGE).toContain('autoComplete="username"');
  });
});

describe('Remember Me is opt-in only', () => {
  it('login page defaults rememberMe to false', () => {
    expect(LOGIN_PAGE).toContain('useState(false)');
  });

  it('login page sends rememberMe in request body', () => {
    expect(LOGIN_PAGE).toContain('rememberMe');
    expect(LOGIN_PAGE).toContain('JSON.stringify');
  });

  it('no default checked on remember checkbox', () => {
    expect(LOGIN_PAGE).not.toMatch(/Checkbox[^>]*checked=\{true\}/);
  });
});
