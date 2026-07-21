"use client";

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, Scale, UserRound } from 'lucide-react';
import { ApiError, apiFetch, dashboardPathForRole } from '@/lib/client-api';

interface RegisterResult {
  user: { id: string; name: string; email: string; role: string };
  officeId: string | null;
  emailVerificationRequired: boolean;
  verificationEmailSent: boolean;
}

const roles = [
  ['LAW_STUDENT', 'طالب حقوق'],
  ['LAW_GRADUATE', 'خريج حقوق'],
  ['TRAINEE_LAWYER', 'محامٍ تحت التدريب'],
  ['REGISTERED_LAWYER', 'محامٍ مقيد بالنقابة'],
] as const;

export default function RegisterPage() {
  const router = useRouter();
  const [userType, setUserType] = useState<'lawyer' | 'office'>('lawyer');
  const [role, setRole] = useState('LAW_STUDENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('كلمتا المرور غير متطابقتين');
      return;
    }
    setLoading(true);
    try {
      const result = await apiFetch<RegisterResult>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone: phone || null, password, userType, role, acceptedTerms }),
      }, false);
      router.replace(result.data!.emailVerificationRequired ? '/auth/verify-email' : dashboardPathForRole(result.data!.user.role));
      router.refresh();
    } catch (value) {
      setError(value instanceof ApiError ? value.message : 'تعذر إنشاء الحساب');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gradient-to-br from-zameel-sand/70 to-background px-4 py-10">
      <div className="mx-auto max-w-xl">
        <Link href="/" className="mb-6 flex items-center justify-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-zameel-teal to-zameel-navy shadow-lg"><Scale className="h-6 w-6 text-white" /></span>
          <span className="text-2xl font-black text-zameel-navy dark:text-zameel-sand">زميل</span>
        </Link>
        <section className="rounded-3xl border bg-card p-6 shadow-xl sm:p-8">
          <h1 className="text-center text-2xl font-black text-zameel-navy dark:text-zameel-sand">إنشاء حساب جديد</h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">اختر نوع الحساب وأدخل بيانات حقيقية قابلة للتحقق</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setUserType('lawyer')} className={`rounded-2xl border-2 p-4 text-center transition ${userType === 'lawyer' ? 'border-zameel-teal bg-zameel-teal/5' : 'border-border'}`}>
              <UserRound className="mx-auto mb-2 h-6 w-6" /><span className="font-bold">محامٍ أو طالب</span>
            </button>
            <button type="button" onClick={() => setUserType('office')} className={`rounded-2xl border-2 p-4 text-center transition ${userType === 'office' ? 'border-zameel-gold bg-zameel-gold/5' : 'border-border'}`}>
              <Building2 className="mx-auto mb-2 h-6 w-6" /><span className="font-bold">مكتب محاماة</span>
            </button>
          </div>
          {error ? <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</div> : null}
          <form onSubmit={submit} className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-2 block text-sm font-semibold">{userType === 'office' ? 'اسم المكتب أو الشركة' : 'الاسم الكامل'}</span>
              <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={100} autoComplete="name" className="h-12 w-full rounded-xl border bg-background px-4 outline-none focus:border-zameel-teal focus:ring-2 focus:ring-zameel-teal/20" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">البريد الإلكتروني</span>
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} autoComplete="email" dir="ltr" className="h-12 w-full rounded-xl border bg-background px-4 text-left outline-none focus:border-zameel-teal focus:ring-2 focus:ring-zameel-teal/20" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">رقم الهاتف <span className="font-normal text-muted-foreground">اختياري</span></span>
              <input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="01xxxxxxxxx" autoComplete="tel" dir="ltr" className="h-12 w-full rounded-xl border bg-background px-4 text-left outline-none focus:border-zameel-teal focus:ring-2 focus:ring-zameel-teal/20" />
            </label>
            {userType === 'lawyer' ? (
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-semibold">الحالة المهنية</span>
                <select value={role} onChange={(event) => setRole(event.target.value)} className="h-12 w-full rounded-xl border bg-background px-4 outline-none focus:border-zameel-teal">
                  {roles.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
            ) : null}
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">كلمة المرور</span>
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} maxLength={72} autoComplete="new-password" dir="ltr" className="h-12 w-full rounded-xl border bg-background px-4 text-left outline-none focus:border-zameel-teal focus:ring-2 focus:ring-zameel-teal/20" />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold">تأكيد كلمة المرور</span>
              <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={8} maxLength={72} autoComplete="new-password" dir="ltr" className="h-12 w-full rounded-xl border bg-background px-4 text-left outline-none focus:border-zameel-teal focus:ring-2 focus:ring-zameel-teal/20" />
            </label>
            <p className="sm:col-span-2 text-xs leading-6 text-muted-foreground">كلمة المرور يجب أن تحتوي على حرف كبير وحرف صغير ورقم ورمز خاص، وألا تتجاوز 72 حرفاً.</p>
            <label className="flex items-start gap-3 sm:col-span-2">
              <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} required className="mt-1 h-4 w-4 accent-zameel-teal" />
              <span className="text-sm leading-6">أوافق على <Link href="/terms" className="font-semibold text-zameel-teal hover:underline">شروط الاستخدام</Link> و<Link href="/privacy" className="font-semibold text-zameel-teal hover:underline">سياسة الخصوصية</Link></span>
            </label>
            <button disabled={loading || !acceptedTerms} className="h-12 rounded-xl bg-zameel-teal font-bold text-white hover:bg-zameel-teal/90 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">
              {loading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">لديك حساب بالفعل؟ <Link href="/auth/login" className="font-bold text-zameel-teal hover:underline">سجّل الدخول</Link></p>
        </section>
      </div>
    </div>
  );
}
