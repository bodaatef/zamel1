"use client";

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Briefcase, Settings, Users } from 'lucide-react';
import { DashboardPageFrame, StatCard } from '@/components/dashboard/page-frame';
import { EmptyState, ErrorState, LoadingState } from '@/components/live/states';
import { ApiError, apiFetch, formatDate } from '@/lib/client-api';
import { OPPORTUNITY_STATUS_LABELS, REPORT_STATUS_LABELS, REPORT_TYPE_LABELS } from '@/lib/zameel-labels';

interface AdminData {
  kind: 'admin';
  platformMode: string;
  stats: { totalUsers: number; totalLawyers: number; totalOffices: number; activeOpportunities: number; newUsersToday: number; applicationsToday: number; pendingVerifications: number } | null;
  capabilities: { analytics: boolean; manageUsers: boolean; moderateOpportunities: boolean; readReports: boolean; resolveReports: boolean; manageSettings: boolean; readAuditLog: boolean };
  recentReports: { id: string; type: string; status: string; subject: string; createdAt: string; reporterUser: { name: string }; reportedUser: { name: string } | null }[];
  recentOpportunities: { id: string; title: string; status: string; createdAt: string; office: { name: string; verificationStatus: string } }[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const payload = await apiFetch<AdminData>('/api/dashboard'); setData(payload.data ?? null); }
    catch (value) { setError(value instanceof ApiError ? value.message : 'تعذر تحميل لوحة الإدارة'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  if (loading) return <DashboardPageFrame type="admin" title="لوحة الإدارة"><LoadingState /></DashboardPageFrame>;
  if (error) return <DashboardPageFrame type="admin" title="لوحة الإدارة"><ErrorState message={error} retry={() => void load()} /></DashboardPageFrame>;
  if (!data) return <DashboardPageFrame type="admin" title="لوحة الإدارة"><EmptyState title="لا توجد بيانات" /></DashboardPageFrame>;
  const c = data.capabilities;
  return <DashboardPageFrame type="admin" title="لوحة الإدارة" description={`وضع المنصة الحالي: ${data.platformMode}`} actions={c.manageSettings ? <Link href="/dashboard/admin/settings" className="inline-flex h-10 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-bold"><Settings className="h-4 w-4" />الإعدادات</Link> : undefined}>
    {c.analytics && data.stats ? <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="إجمالي المستخدمين" value={data.stats.totalUsers} /><StatCard label="المحامون وطلاب الحقوق" value={data.stats.totalLawyers} /><StatCard label="المكاتب" value={data.stats.totalOffices} /><StatCard label="فرص منشورة" value={data.stats.activeOpportunities} /></div><div className="mt-4 grid gap-4 sm:grid-cols-3"><StatCard label="تسجيلات اليوم" value={data.stats.newUsersToday} /><StatCard label="طلبات اليوم" value={data.stats.applicationsToday} /><StatCard label="تحققات معلقة" value={data.stats.pendingVerifications} /></div></> : <section className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">تعرض هذه اللوحة فقط البيانات التي يسمح بها دورك الحالي.</section>}
    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      {c.moderateOpportunities ? <section className="rounded-2xl border bg-card p-5"><header className="mb-4 flex justify-between"><h2 className="flex items-center gap-2 font-black"><Briefcase className="h-5 w-5" />فرص تنتظر المراجعة</h2><Link href="/dashboard/admin/opportunities" className="text-xs font-bold text-zameel-teal">إدارة</Link></header><div className="space-y-3">{data.recentOpportunities.length ? data.recentOpportunities.map((item) => <Link href={`/dashboard/admin/opportunities?opportunity=${item.id}`} key={item.id} className="block rounded-xl border p-4"><div className="flex justify-between gap-3"><strong>{item.title}</strong><span className="text-xs">{OPPORTUNITY_STATUS_LABELS[item.status] ?? item.status}</span></div><p className="mt-1 text-sm text-muted-foreground">{item.office.name} • {formatDate(item.createdAt)}</p></Link>) : <p className="py-8 text-center text-sm text-muted-foreground">لا توجد فرص معلقة</p>}</div></section> : null}
      {c.readReports ? <section className="rounded-2xl border bg-card p-5"><header className="mb-4 flex justify-between"><h2 className="flex items-center gap-2 font-black"><AlertTriangle className="h-5 w-5" />آخر البلاغات</h2><Link href="/dashboard/admin/reports" className="text-xs font-bold text-zameel-teal">عرض</Link></header><div className="space-y-3">{data.recentReports.length ? data.recentReports.map((item) => <Link href={`/dashboard/admin/reports?report=${item.id}`} key={item.id} className="block rounded-xl border p-4"><div className="flex justify-between gap-3"><strong>{item.subject}</strong><span className="text-xs">{REPORT_STATUS_LABELS[item.status] ?? item.status}</span></div><p className="mt-1 text-sm text-muted-foreground">{REPORT_TYPE_LABELS[item.type] ?? item.type} • بواسطة {item.reporterUser.name}</p></Link>) : <p className="py-8 text-center text-sm text-muted-foreground">لا توجد بلاغات</p>}</div></section> : null}
    </div>
    <div className="mt-6 grid gap-4 sm:grid-cols-3">{c.manageUsers ? <Link href="/dashboard/admin/users" className="rounded-2xl border bg-card p-5"><Users className="h-6 w-6 text-zameel-teal" /><strong className="mt-3 block">إدارة المستخدمين</strong></Link> : null}{c.moderateOpportunities ? <Link href="/dashboard/admin/opportunities" className="rounded-2xl border bg-card p-5"><Briefcase className="h-6 w-6 text-zameel-teal" /><strong className="mt-3 block">مراجعة الفرص</strong></Link> : null}{c.readReports ? <Link href="/dashboard/admin/reports" className="rounded-2xl border bg-card p-5"><AlertTriangle className="h-6 w-6 text-zameel-teal" /><strong className="mt-3 block">البلاغات</strong></Link> : null}</div>
  </DashboardPageFrame>;
}
