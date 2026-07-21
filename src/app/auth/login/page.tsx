"use client";

import { FormEvent, Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, Scale } from 'lucide-react';
import { ApiError, apiFetch, dashboardPathForRole } from '@/lib/client-api';

interface LoginResult {
  user: { id: string; name: string; email: string; role: string; emailVerified: boolean };
  officeId: string | null;
  expiresIn: number;
}

function safeRedirect(value: string | null, fallback: string): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : fallback;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await apiFetch<LoginResult>('/api/auth', {
        method: 'POST',
        body: JSON.stringify({ email, password, rememberMe }),
      }, false);
      const data = result.data!;
      router.replace(safeRedirect(searchParams.get('redirect'), dashboardPathForRole(data.user.role)));
      router.refresh();
    } catch (value) {
      setError(value instanceof ApiError ? value.message : 'تعذر تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gradient-to-br from-zameel-sand/70 to-background px-4 py-12">
      <div className="mx-auto max-w-md">
        <Link href="/" className="mb-7 flex items-center justify-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-zameel-teal to-zameel-navy shadow-lg">
            <Scale className="h-7 w-7 text-white" />
          </span>
          <span className="text-2xl font-black text-zameel-navy dark:text-zameel-sand">زميل</span>
        </Link>
        <section className="rounded-3xl border bg-card p-6 shadow-xl sm:p-8">
          <h1 className="text-center text-2xl font-black text-zameel-navy dark:text-zameel-sand">تسجيل الدخول</h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">استخدم بيانات حسابك للوصول إلى لوحة التحكم</p>
          {error ? <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</div> : null}
          <form onSubmit={submit} className="mt-6 space-y-5">
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold"><Mail className="h-4 w-4" />البريد الإلكتروني</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                maxLength={254}
                dir="ltr"
                className="h-12 w-full rounded-xl border bg-background px-4 text-left outline-none transition focus:border-zameel-teal focus:ring-2 focus:ring-zameel-teal/20"
              />
            </label>
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold"><Lock className="h-4 w-4" />كلمة المرور</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                minLength={8}
                maxLength={72}
                dir="ltr"
                className="h-12 w-full rounded-xl border bg-background px-4 text-left outline-none transition focus:border-zameel-teal focus:ring-2 focus:ring-zameel-teal/20"
              />
            </label>
            <div className="flex items-center justify-between gap-4 text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} className="h-4 w-4 accent-zameel-teal" />
                تذكرني
              </label>
              <Link href="/auth/forgot-password" className="font-semibold text-zameel-teal hover:underline">نسيت كلمة المرور؟</Link>
            </div>
            <button disabled={loading} className="h-12 w-full rounded-xl bg-zameel-teal font-bold text-white transition hover:bg-zameel-teal/90 disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            ليس لديك حساب؟ <Link href="/auth/register" className="font-bold text-zameel-teal hover:underline">أنشئ حساباً</Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="p-20 text-center">جاري التحميل...</div>}><LoginForm /></Suspense>;
}
