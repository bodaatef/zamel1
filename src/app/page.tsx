"use client";

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Briefcase, Building2, CheckCircle2, MapPin, Search, ShieldCheck, Users } from 'lucide-react';
import { COMPENSATION_TYPE_LABELS, OPPORTUNITY_TYPE_LABELS, WORK_MODE_LABELS } from '@/lib/zameel-labels';

interface PublicStats { opportunities: number; offices: number; lawyers: number; }
interface Opportunity {
  id: string; title: string; type: string; workMode: string; compensationType: string;
  compensationMin: number | null; compensationMax: number | null; currency: string;
  office: { name: string }; governorate: { name: string } | null; city: { name: string } | null;
}

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);

  useEffect(() => {
    void Promise.all([
      fetch('/api/platform/public', { cache: 'no-store' }).then((response) => response.ok ? response.json() : null),
      fetch('/api/opportunities?limit=3', { cache: 'no-store' }).then((response) => response.ok ? response.json() : null),
    ]).then(([statsPayload, opportunitiesPayload]) => {
      setStats(statsPayload?.data ?? null);
      setOpportunities(opportunitiesPayload?.data ?? []);
    }).catch(() => undefined);
  }, []);

  const statCards = useMemo(() => [
    { label: 'فرصة منشورة', value: stats?.opportunities, Icon: Briefcase },
    { label: 'مكتب نشط', value: stats?.offices, Icon: Building2 },
    { label: 'محامٍ وطالب حقوق', value: stats?.lawyers, Icon: Users },
  ], [stats]);
  const trustCards = [
    { Icon: ShieldCheck, title: 'خصوصية التواصل', description: 'لا تُكشف بيانات الاتصال إلا بعد طلب المكتب وموافقة المتقدم.' },
    { Icon: CheckCircle2, title: 'صلاحيات واضحة', description: 'كل مكتب يرى طلباته فقط، وكل متقدم يرى طلباته فقط، والإدارة تعمل بسجل مراجعة.' },
    { Icon: Briefcase, title: 'فرص بلا تفاصيل قضايا', description: 'الإعلان يصف المهمة والمتطلبات دون تخزين مستندات القضايا أو أسرار العملاء.' },
  ];

  function search(event: FormEvent) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/opportunities?q=${encodeURIComponent(value)}` : '/opportunities');
  }

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-zameel-navy via-[#113451] to-zameel-teal text-white">
        <div className="absolute inset-0 bg-pattern opacity-20" />
        <div className="container relative mx-auto px-4 py-20 text-center md:py-28">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">منصة متخصصة في الفرص القانونية المهنية</span>
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-black leading-tight md:text-6xl">فرص قانونية حقيقية<br /><span className="text-zameel-gold">وتواصل يحفظ خصوصيتك</span></h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-white/80">يربط زميل طلاب وخريجي الحقوق والمحامين بمكاتب المحاماة، من التقديم وحتى طلب التواصل، دون نشر بيانات القضايا أو كشف بيانات الاتصال قبل الموافقة.</p>
          <form onSubmit={search} className="mx-auto mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-2xl sm:flex-row">
            <div className="relative flex-1"><Search className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث عن تدريب أو وظيفة أو تغطية جلسات" className="h-12 w-full rounded-xl border border-slate-200 bg-white pr-12 pl-4 text-slate-900 outline-none focus:border-zameel-teal" /></div>
            <button className="h-12 rounded-xl bg-zameel-teal px-7 font-bold text-white hover:bg-zameel-teal/90">بحث</button>
          </form>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/auth/register"><span className="inline-flex h-12 items-center justify-center rounded-xl bg-zameel-gold px-7 font-black text-zameel-navy">أنشئ حسابك</span></Link><Link href="/opportunities"><span className="inline-flex h-12 items-center justify-center rounded-xl border border-white/30 px-7 font-bold hover:bg-white/10">تصفح الفرص</span></Link></div>
        </div>
      </section>

      <section className="border-b bg-zameel-sand/50 py-10">
        <div className="container mx-auto grid grid-cols-1 gap-4 px-4 sm:grid-cols-3">
          {statCards.map(({ label, value, Icon }) => (
            <div key={label} className="rounded-2xl border bg-card p-5 text-center"><Icon className="mx-auto h-6 w-6 text-zameel-teal" /><p className="mt-2 text-3xl font-black text-zameel-navy dark:text-zameel-sand">{typeof value === 'number' ? value.toLocaleString('ar-EG') : '—'}</p><p className="text-sm text-muted-foreground">{label}</p></div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="flex items-end justify-between gap-4"><div><p className="font-bold text-zameel-teal">أحدث الفرص</p><h2 className="mt-2 text-3xl font-black text-zameel-navy dark:text-zameel-sand">ابدأ من الفرص المنشورة فعلياً</h2></div><Link href="/opportunities" className="hidden items-center gap-2 font-bold text-zameel-teal sm:flex">عرض الكل <ArrowLeft className="h-4 w-4" /></Link></div>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {opportunities.length ? opportunities.map((item) => (
            <Link key={item.id} href={`/opportunities/${item.id}`} className="group rounded-2xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:border-zameel-teal/40 hover:shadow-lg">
              <div className="flex items-center justify-between gap-3"><span className="rounded-full bg-zameel-teal/10 px-3 py-1 text-xs font-bold text-zameel-teal">{OPPORTUNITY_TYPE_LABELS[item.type] ?? item.type}</span><span className="text-xs text-muted-foreground">{WORK_MODE_LABELS[item.workMode] ?? item.workMode}</span></div>
              <h3 className="mt-4 line-clamp-2 text-lg font-black group-hover:text-zameel-teal">{item.title}</h3><p className="mt-2 text-sm font-semibold text-muted-foreground">{item.office.name}</p>
              <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{item.city?.name ?? item.governorate?.name ?? 'الموقع غير محدد'}</p>
              <p className="mt-3 text-sm font-bold text-zameel-navy dark:text-zameel-sand">{COMPENSATION_TYPE_LABELS[item.compensationType] ?? item.compensationType}{item.compensationMin !== null ? ` • ${item.compensationMin.toLocaleString('ar-EG')}${item.compensationMax ? `–${item.compensationMax.toLocaleString('ar-EG')}` : ''} ${item.currency}` : ''}</p>
            </Link>
          )) : <div className="col-span-full rounded-2xl border border-dashed p-10 text-center text-muted-foreground">لا توجد فرص منشورة حالياً. لن نعرض بيانات تجريبية بدلاً منها.</div>}
        </div>
      </section>

      <section className="bg-zameel-navy py-16 text-white">
        <div className="container mx-auto grid gap-8 px-4 md:grid-cols-3">
          {trustCards.map(({ Icon, title, description }) => <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-6"><Icon className="h-8 w-8 text-zameel-gold" /><h3 className="mt-4 text-xl font-black">{title}</h3><p className="mt-2 leading-7 text-white/70">{description}</p></div>)}
        </div>
      </section>
    </div>
  );
}
