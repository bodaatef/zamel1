import { test as base, APIRequestContext, expect } from '@playwright/test';
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'fs';

const BASE_URL = process.env.E2E_BASE_URL || 'https://zamel1-roan.vercel.app';
const EXPIRES = Math.floor(Date.now() / 1000) + 86400;

interface ZameelFixtures {
  lawyerRequest: APIRequestContext;
  officeRequest: APIRequestContext;
  adminRequest: APIRequestContext;
  publicRequest: APIRequestContext;
}

async function loginAs(
  request: APIRequestContext,
  email: string,
  password: string,
): Promise<string[]> {
  const res = await request.post('/api/auth', {
    data: { email, password },
  });
  expect(res.ok()).toBeTruthy();
  const headers = res.headers();
  const setCookie = headers['set-cookie'] || '';
  return setCookie.split(',').map((c) => c.trim().split(';')[0]);
}

function buildStorageState(cookies: string[]) {
  return {
    cookies: cookies.map((c) => {
      const eqIdx = c.indexOf('=');
      const name = c.substring(0, eqIdx).trim();
      const value = c.substring(eqIdx + 1).trim();
      return {
        name,
        value,
        domain: new URL(BASE_URL).hostname,
        path: '/',
        expires: EXPIRES,
        httpOnly: true,
        secure: true,
        sameSite: 'Lax' as const,
      };
    }),
    origins: [],
  };
}

export const test = base.extend<ZameelFixtures>({
  lawyerRequest: async ({ playwright }, use) => {
    const ctx = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: {
        ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET
          ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET }
          : {}),
      },
    });
    const cookies = await loginAs(ctx, process.env.E2E_LAWYER_EMAIL!, process.env.E2E_LAWYER_PASSWORD!);
    const state = buildStorageState(cookies);
    const authed = await playwright.request.newContext({
      baseURL: BASE_URL,
      storageState: { cookies: state.cookies, origins: [] },
      extraHTTPHeaders: {
        ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET
          ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET }
          : {}),
      },
    });
    await use(authed);
    await authed.dispose();
    await ctx.dispose();
  },

  officeRequest: async ({ playwright }, use) => {
    const ctx = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: {
        ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET
          ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET }
          : {}),
      },
    });
    const cookies = await loginAs(ctx, process.env.E2E_OFFICE_EMAIL!, process.env.E2E_OFFICE_PASSWORD!);
    const state = buildStorageState(cookies);
    const authed = await playwright.request.newContext({
      baseURL: BASE_URL,
      storageState: { cookies: state.cookies, origins: [] },
      extraHTTPHeaders: {
        ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET
          ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET }
          : {}),
      },
    });
    await use(authed);
    await authed.dispose();
    await ctx.dispose();
  },

  adminRequest: async ({ playwright }, use) => {
    const ctx = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: {
        ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET
          ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET }
          : {}),
      },
    });
    const cookies = await loginAs(ctx, process.env.E2E_ADMIN_EMAIL!, process.env.E2E_ADMIN_PASSWORD!);
    const state = buildStorageState(cookies);
    const authed = await playwright.request.newContext({
      baseURL: BASE_URL,
      storageState: { cookies: state.cookies, origins: [] },
      extraHTTPHeaders: {
        ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET
          ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET }
          : {}),
      },
    });
    await use(authed);
    await authed.dispose();
    await ctx.dispose();
  },

  publicRequest: async ({ playwright }, use) => {
    const ctx = await playwright.request.newContext({
      baseURL: BASE_URL,
      extraHTTPHeaders: {
        ...(process.env.VERCEL_AUTOMATION_BYPASS_SECRET
          ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET }
          : {}),
      },
    });
    await use(ctx);
    await ctx.dispose();
  },
});

export { expect };
export const TEST_STATE_DIR = 'test-results';
export function writeState(key: string, value: string) {
  mkdirSync(TEST_STATE_DIR, { recursive: true });
  writeFileSync(`${TEST_STATE_DIR}/.${key}`, value);
}
export function readState(key: string): string | null {
  const f = `${TEST_STATE_DIR}/.${key}`;
  return existsSync(f) ? readFileSync(f, 'utf8').trim() : null;
}
