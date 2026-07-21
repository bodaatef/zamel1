"use client";

import { useCallback, useEffect, useState } from 'react';
import { DashboardPageFrame } from '@/components/dashboard/page-frame';
import { EmptyState, ErrorState, LoadingState } from '@/components/live/states';
import { ApiError, apiFetch, formatDate } from '@/lib/client-api';
import { REPORT_STATUS_LABELS, REPORT_TYPE_LABELS, statusTone } from '@/lib/zameel-labels';

interface ReportItem { id: string; type: string; status: string; subject: string; description: string | null; resolutionNotes: string | null; actionTaken: string | null; createdAt: string; reporterUser: { name: string }; reportedUser: { name: string } | null }
interface AuthData { user: { role: string } }
const resolvingRoles = new Set(['SUPER_ADMIN', 'ADMIN', 'MODERATOR']);

export default function ReportsPage() {
  const [items, setItems] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('PENDING');
  const [busy, setBusy] = useState('');
  const [canResolve, setCanResolve] = useState(false);
  const load = useCallback(async (status: string) => {
    setLoading(true); setError('');
    try {
      const [payload, auth] = await Promise.all([apiFetch<ReportItem[]>(`/api/reports?status=${status}&limit=50`), apiFetch<AuthData>('/api/auth')]);
      setItems(payload.data ?? []);
      setCanResolve(resolvingRoles.has(auth.data?.user.role ?? ''));
    } catch (value) { setError(value instanceof ApiError ? value.message : 'تعذر تحميل البلاغات'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(filter); }, [load, filter]);
  async function update(id: string, status: string) {
    const notes = window.prompt('ملاحظات القرار (اختياري)') ?? '';
    setBusy(id);
    try { await apiFetch(`/api/reports/${id}`, { method: 'PATCH', body: JSON.stringify({ status, resolutionNotes: notes }) }); await load(filter); }
    catch (value) { window.alert(value instanceof ApiError ? value.message : 'تعذر تحديث البلاغ'); }
    finally { setBusy(''); }
  }
  return <DashboardPageFrame type="admin" title="البلاغات">
    <div className="mb-5 flex flex-wrap gap-2">{['PENDING', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'].map((status) => <button key={status} onClick={() => setFilter(status)} className={`rounded-full border px-4 py-2 text-sm font-bold ${filter === status ? 'bg-zameel-teal text-white' : 'bg-card'}`}>{REPORT_STATUS_LABELS[status]}</button>)}</div>
    {loading ? <LoadingState /> : error ? <ErrorState message={error} retry={() => void load(filter)} /> : items.length ? <div className="space-y-4">{items.map((item) => <article key={item.id} className="rounded-2xl border bg-card p-5"><div className="flex flex-col justify-between gap-3 sm:flex-row"><div><h2 className="font-black">{item.subject}</h2><p className="mt-1 text-sm text-muted-foreground">{REPORT_TYPE_LABELS[item.type] ?? item.type} • بواسطة {item.reporterUser.name} • {formatDate(item.createdAt)}</p></div><span className={`self-start rounded-full border px-3 py-1 text-xs font-bold ${statusTone(item.status)}`}>{REPORT_STATUS_LABELS[item.status] ?? item.status}</span></div>{item.description ? <p className="mt-4 whitespace-pre-line rounded-xl bg-muted p-4 text-sm leading-7">{item.description}</p> : null}{canResolve && !['RESOLVED', 'DISMISSED'].includes(item.status) ? <div className="mt-4 flex flex-wrap gap-2"><button disabled={busy === item.id} onClick={() => void update(item.id, 'UNDER_REVIEW')} className="rounded-xl border px-4 py-2 text-sm font-bold">بدء المراجعة</button><button disabled={busy === item.id} onClick={() => void update(item.id, 'RESOLVED')} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">تم الحل</button><button disabled={busy === item.id} onClick={() => void update(item.id, 'DISMISSED')} className="rounded-xl border px-4 py-2 text-sm font-bold text-red-600">استبعاد</button></div> : null}</article>)}</div> : <EmptyState title="لا توجد بلاغات بهذه الحالة" />}
  </DashboardPageFrame>;
}
