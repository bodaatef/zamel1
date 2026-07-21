"use client";
import { FormEvent, Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { DashboardPageFrame } from '@/components/dashboard/page-frame';
import { EmptyState, ErrorState, LoadingState } from '@/components/live/states';
import { ApiError, apiFetch, formatDate } from '@/lib/client-api';
import { ROLE_LABELS, statusTone } from '@/lib/zameel-labels';
interface UserItem { id: string; name: string; email: string; phone: string | null; role: string; status: string; isActive: boolean; emailVerified: boolean; lastLoginAt: string | null; createdAt: string; _count: { applications: number; officeMemberships: number } }

function UsersContent() {
  const params = useSearchParams();
  const role = params.get('role') ?? '';
  const [items, setItems] = useState<UserItem[]>([]), [loading, setLoading] = useState(true), [error, setError] = useState(''), [query, setQuery] = useState(''), [busy, setBusy] = useState('');
  const load = useCallback(async (search = '') => { setLoading(true); setError(''); try { const payload = await apiFetch<UserItem[]>(`/api/admin/users?limit=50${search ? `&q=${encodeURIComponent(search)}` : ''}${role ? `&role=${encodeURIComponent(role)}` : ''}`); setItems(payload.data ?? []); } catch (value) { setError(value instanceof ApiError ? value.message : 'تعذر تحميل المستخدمين'); } finally { setLoading(false); } }, [role]);
  useEffect(() => { void load(); }, [load]);
  async function setStatus(id: string, status: string) { setBusy(id); try { await apiFetch(`/api/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); await load(query); } catch (value) { window.alert(value instanceof ApiError ? value.message : 'تعذر تحديث المستخدم'); } finally { setBusy(''); } }
  function search(event: FormEvent) { event.preventDefault(); void load(query.trim()); }
  return <DashboardPageFrame type="admin" title={role ? `المستخدمون: ${ROLE_LABELS[role] ?? role}` : 'إدارة المستخدمين'} description="التعليق وإعادة التفعيل يسجلان في سجل التدقيق"><form onSubmit={search} className="mb-5 flex gap-2"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="الاسم أو البريد أو الهاتف" className="h-11 flex-1 rounded-xl border bg-card px-4" /><button className="rounded-xl bg-zameel-teal px-5 font-bold text-white">بحث</button></form>{loading ? <LoadingState /> : error ? <ErrorState message={error} retry={() => void load(query)} /> : items.length ? <div className="overflow-x-auto rounded-2xl border bg-card"><table className="w-full min-w-[900px] text-sm"><thead className="bg-muted/70 text-right"><tr><th className="p-4">المستخدم</th><th className="p-4">الدور</th><th className="p-4">الحالة</th><th className="p-4">التوثيق</th><th className="p-4">آخر دخول</th><th className="p-4">إجراء</th></tr></thead><tbody>{items.map((user) => <tr key={user.id} className="border-t"><td className="p-4"><strong>{user.name}</strong><small className="mt-1 block text-muted-foreground" dir="ltr">{user.email}</small></td><td className="p-4">{ROLE_LABELS[user.role] ?? user.role}</td><td className="p-4"><span className={`rounded-full border px-2 py-1 text-xs font-bold ${statusTone(user.status)}`}>{user.status}</span></td><td className="p-4">{user.emailVerified ? 'موثق' : 'غير موثق'}</td><td className="p-4">{formatDate(user.lastLoginAt)}</td><td className="p-4">{user.status === 'ACTIVE' ? <button disabled={busy === user.id} onClick={() => void setStatus(user.id, 'SUSPENDED')} className="rounded-lg border px-3 py-2 font-bold text-red-600">تعليق</button> : <button disabled={busy === user.id} onClick={() => void setStatus(user.id, 'ACTIVE')} className="rounded-lg border px-3 py-2 font-bold text-emerald-700">تفعيل</button>}</td></tr>)}</tbody></table></div> : <EmptyState title="لا توجد نتائج" />}</DashboardPageFrame>;
}

export default function UsersPage() {
  return <Suspense fallback={<div className="flex items-center justify-center min-h-[50vh]">جاري التحميل...</div>}><UsersContent /></Suspense>;
}
