"use client";

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Briefcase, MapPin, Search } from 'lucide-react';
import { EmptyState, ErrorState, LoadingState } from '@/components/live/states';
import { ApiError, apiFetch, formatDate } from '@/lib/client-api';
import { COMPENSATION_TYPE_LABELS, OPPORTUNITY_TYPE_LABELS, WORK_MODE_LABELS } from '@/lib/zameel-labels';

interface ReferenceData { governorates: { id: string; name: string }[]; enums: { opportunityTypes: string[]; workModes: string[] } }
interface Opportunity {
  id: string; title: string; description: string; type: string; workMode: string; compensationType: string;
  compensationMin: number | null; compensationMax: number | null; currency: string; applicationDeadline: string | null;
  isUrgent: boolean; isFeatured: boolean; createdAt: string;
  office: { name: string; logoUrl: string | null }; governorate: { name: string } | null; city: { name: string } | null;
  practiceAreas: { practiceArea: { id: string; name: string } }[];
}
interface Pagination { total: number; page: number; totalPages: number; hasNext: boolean; hasPrev: boolean }

function OpportunitiesContent() {
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [type, setType] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [governorateId, setGovernorateId] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Opportunity[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [reference, setReference] = useState<ReferenceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void apiFetch<ReferenceData>('/api/reference', {}, false).then((result) => setReference(result.data!)).catch(() => undefined);
  }, []);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    const params = new URLSearchParams({ page: String(page), limit: '12' });
    if (q.trim()) params.set('q', q.trim());
    if (type) params.set('type', type);
    if (workMode) params.set('workMode', workMode);
    if (governorateId) params.set('governorateId', governorateId);
    try {
      const result = await apiFetch<Opportunity[]>(`/api/opportunities?${params}`, {}, false);
      setItems(result.data ?? []);
      setPagination(result.pagination as unknown as Pagination);
    } catch (value) {
      setError(value instanceof ApiError ? value.message : 'تعذر تحميل الفرص');
    } finally { setLoading(false); }
  }, [governorateId, page, q, type, workMode]);

  useEffect(() => { const timer = window.setTimeout(() => void load(), 250); return () => window.clearTimeout(timer); }, [load]);
  useEffect(() => { setPage(1); }, [q, type, workMode, governorateId]);

  return (
    <div className="min-h-screen bg-muted/20">
      <section className="bg-gradient-to-br from-zameel-navy to-zameel-teal py-12 text-white"><div className="container mx-auto px-4"><h1 className="text-3xl font-black md:text-4xl">الفرص القانونية المنشورة</h1><p className="mt-3 max-w-2xl text-white/75">النتائج هنا تأتي مباشرة من قاعدة البيانات ولا تتضمن فرصاً أو أرقاماً تجريبية.</p></div></section>
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm md:grid-cols-4">
          <label className="relative md:col-span-2"><Search className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" /><input value={q} onChange={(event) => setQ(event.target.value)} placeholder="اسم الفرصة أو المكتب أو التخصص" className="h-12 w-full rounded-xl border bg-background pr-12 pl-4 outline-none focus:border-zameel-teal" /></label>
          <select value={type} onChange={(event) => setType(event.target.value)} className="h-12 rounded-xl border bg-background px-3"><option value="">كل أنواع الفرص</option>{reference?.enums.opportunityTypes.map((value) => <option key={value} value={value}>{OPPORTUNITY_TYPE_LABELS[value] ?? value}</option>)}</select>
          <select value={workMode} onChange={(event) => setWorkMode(event.target.value)} className="h-12 rounded-xl border bg-background px-3"><option value="">كل أنظمة العمل</option>{reference?.enums.workModes.map((value) => <option key={value} value={value}>{WORK_MODE_LABELS[value] ?? value}</option>)}</select>
          <select value={governorateId} onChange={(event) => setGovernorateId(event.target.value)} className="h-12 rounded-xl border bg-background px-3 md:col-span-2"><option value="">كل المحافظات</option>{reference?.governorates.map((value) => <option key={value.id} value={value.id}>{value.name}</option>)}</select>
          <div className="flex items-center px-2 text-sm text-muted-foreground md:col-span-2">{pagination ? `${pagination.total.toLocaleString('ar-EG')} نتيجة` : 'جاري حساب النتائج'}</div>
        </div>
        {loading ? <LoadingState label="جاري تحميل الفرص..." /> : error ? <ErrorState message={error} retry={() => void load()} /> : items.length === 0 ? <div className="mt-8"><EmptyState title="لا توجد فرص مطابقة" description="غيّر كلمات البحث أو الفلاتر، أو عد لاحقاً عند نشر فرص جديدة." /></div> : (
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {items.map((item) => <Link key={item.id} href={`/opportunities/${item.id}`} className="group rounded-2xl border bg-card p-6 shadow-sm transition hover:border-zameel-teal/40 hover:shadow-lg">
              <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-zameel-teal/10 px-3 py-1 text-xs font-bold text-zameel-teal">{OPPORTUNITY_TYPE_LABELS[item.type] ?? item.type}</span><span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">{WORK_MODE_LABELS[item.workMode] ?? item.workMode}</span>{item.isUrgent ? <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">عاجلة</span> : null}{item.isFeatured ? <span className="rounded-full bg-zameel-gold/20 px-3 py-1 text-xs font-bold text-zameel-navy">مميزة</span> : null}</div>
              <h2 className="mt-4 text-xl font-black group-hover:text-zameel-teal">{item.title}</h2><p className="mt-2 font-semibold text-muted-foreground">{item.office.name}</p><p className="mt-3 line-clamp-2 text-sm leading-7 text-foreground/70">{item.description}</p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground"><span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{item.city?.name ?? item.governorate?.name ?? 'غير محدد'}</span><span className="flex items-center gap-1"><Briefcase className="h-4 w-4" />{COMPENSATION_TYPE_LABELS[item.compensationType] ?? item.compensationType}</span><span>آخر موعد: {formatDate(item.applicationDeadline)}</span></div>
              {item.compensationMin !== null ? <p className="mt-4 font-black text-zameel-navy dark:text-zameel-sand">{item.compensationMin.toLocaleString('ar-EG')}{item.compensationMax ? ` – ${item.compensationMax.toLocaleString('ar-EG')}` : ''} {item.currency}</p> : null}
            </Link>)}
          </div>
        )}
        {pagination && pagination.totalPages > 1 ? <div className="mt-8 flex items-center justify-center gap-3"><button disabled={!pagination.hasPrev} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border bg-card px-4 py-2 disabled:opacity-40">السابق</button><span className="text-sm">صفحة {pagination.page} من {pagination.totalPages}</span><button disabled={!pagination.hasNext} onClick={() => setPage((value) => value + 1)} className="rounded-lg border bg-card px-4 py-2 disabled:opacity-40">التالي</button></div> : null}
      </div>
    </div>
  );
}

export default function OpportunitiesPage() {
  return <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]">جاري التحميل...</div>}><OpportunitiesContent /></Suspense>;
}
