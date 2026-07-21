"use client";

import { useCallback, useEffect, useState } from 'react';
import { DashboardPageFrame } from '@/components/dashboard/page-frame';
import { EmptyState, ErrorState, LoadingState } from '@/components/live/states';
import { ApiError, apiFetch, formatDate } from '@/lib/client-api';
import { statusTone } from '@/lib/zameel-labels';

interface ContactItem {
  id: string; status: string; message: string | null; responseMessage: string | null; createdAt: string; expiresAt: string | null;
  targetUser: { id: string; name: string; avatarUrl: string | null; email: string | null; phone: string | null; linkedinUrl: string | null; cvUrl: string | null };
  application: { id: string; opportunity: { id: string; title: string } } | null;
}
const labels: Record<string, string> = { PENDING: 'بانتظار الرد', APPROVED: 'تمت الموافقة', DECLINED: 'مرفوض', EXPIRED: 'منتهي' };
export default function OfficeContactsPage() {
  const [items, setItems] = useState<ContactItem[]>([]), [loading, setLoading] = useState(true), [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const payload = await apiFetch<ContactItem[]>('/api/contact-requests?limit=50'); setItems(payload.data ?? []); } catch (value) { setError(value instanceof ApiError ? value.message : 'تعذر تحميل طلبات التواصل'); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  return <DashboardPageFrame type="office" title="طلبات التواصل" description="لا تظهر بيانات الاتصال إلا بعد موافقة المرشح">{loading ? <LoadingState /> : error ? <ErrorState message={error} retry={() => void load()} /> : items.length ? <div className="space-y-4">{items.map((item) => <article key={item.id} className="rounded-2xl border bg-card p-5"><div className="flex flex-col justify-between gap-3 sm:flex-row"><div><h2 className="font-black">{item.targetUser.name}</h2><p className="mt-1 text-sm text-muted-foreground">{item.application?.opportunity.title ?? 'تواصل مباشر مع مرشح'} • {formatDate(item.createdAt)}</p></div><span className={`self-start rounded-full border px-3 py-1 text-xs font-bold ${statusTone(item.status)}`}>{labels[item.status] ?? item.status}</span></div>{item.message ? <p className="mt-4 rounded-xl bg-muted p-3 text-sm">رسالة المكتب: {item.message}</p> : null}{item.responseMessage ? <p className="mt-3 rounded-xl border p-3 text-sm">رد المرشح: {item.responseMessage}</p> : null}{item.status === 'APPROVED' ? <div className="mt-4 grid gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950 sm:grid-cols-2"><p><strong>البريد:</strong> <span dir="ltr">{item.targetUser.email ?? 'لم يشارك'}</span></p><p><strong>الهاتف:</strong> <span dir="ltr">{item.targetUser.phone ?? 'لم يشارك'}</span></p>{item.targetUser.linkedinUrl ? <a href={item.targetUser.linkedinUrl} target="_blank" rel="noreferrer" className="font-bold underline">LinkedIn</a> : null}{item.targetUser.cvUrl ? <a href={item.targetUser.cvUrl} target="_blank" rel="noreferrer" className="font-bold underline">السيرة الذاتية</a> : null}</div> : null}</article>)}</div> : <EmptyState title="لا توجد طلبات تواصل" />}</DashboardPageFrame>;
}
