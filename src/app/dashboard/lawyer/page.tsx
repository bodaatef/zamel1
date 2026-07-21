"use client";

import Link from 'next/link';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Bell, FileText, Heart, MessageSquare, User } from 'lucide-react';
import { DashboardPageFrame, StatCard } from '@/components/dashboard/page-frame';
import { EmptyState, ErrorState, LoadingState } from '@/components/live/states';
import { ApiError, apiFetch, formatDate } from '@/lib/client-api';
import { APPLICATION_STATUS_LABELS, CONTACT_STATUS_LABELS } from '@/lib/zameel-labels';

interface Data {
  kind: 'lawyer';
  user: { name: string; email: string; emailVerified: boolean };
  profile: { profileCompletion: number; yearsOfExperience: number; isAvailable: boolean; verificationStatus: string };
  stats: { applicationCount: number; activeApplicationCount: number; savedCount: number };
  recentApplications: { id: string; status: string; createdAt: string; opportunity: { id: string; title: string; office: { name: string } } }[];
  notifications: { id: string; title: string; body: string | null; link: string | null; isRead: boolean; createdAt: string }[];
  contactRequests: { id: string; status: string; message: string | null; createdAt: string; office: { name: string }; application: { opportunity: { id: string; title: string } } | null }[];
}

export default function LawyerDashboard() {
  const [data, setData] = useState<Data | null>(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  const load = useCallback(async () => { setLoading(true); setError(''); try { const payload = await apiFetch<Data>('/api/dashboard'); setData(payload.data ?? null); } catch (value) { setError(value instanceof ApiError ? value.message : 'تعذر تحميل لوحة التحكم'); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  if (loading) return <DashboardPageFrame type="lawyer" title="لوحة التحكم"><LoadingState label="جاري تحميل بياناتك..." /></DashboardPageFrame>;
  if (error) return <DashboardPageFrame type="lawyer" title="لوحة التحكم"><ErrorState message={error} retry={() => void load()} /></DashboardPageFrame>;
  if (!data) return <DashboardPageFrame type="lawyer" title="لوحة التحكم"><EmptyState title="لا توجد بيانات للحساب" /></DashboardPageFrame>;
  return <DashboardPageFrame type="lawyer" title={`مرحباً، ${data.user.name}`} description="ملخص طلباتك وآخر التحديثات" actions={<Link href="/dashboard/lawyer/profile" className="inline-flex h-10 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-bold"><User className="h-4 w-4" />تحديث الملف</Link>}>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="اكتمال الملف" value={`${data.profile.profileCompletion}%`} /><StatCard label="إجمالي الطلبات" value={data.stats.applicationCount} /><StatCard label="طلبات جارية" value={data.stats.activeApplicationCount} /><StatCard label="فرص محفوظة" value={data.stats.savedCount} /></div>
    {!data.user.emailVerified ? <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">بريدك الإلكتروني غير موثق. <Link href="/auth/verify-email" className="underline">أرسل رابط التحقق الآن</Link>.</div> : null}
    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <Panel title="آخر الطلبات" icon={<FileText className="h-5 w-5" />} href="/dashboard/lawyer/applications">
        {data.recentApplications.length ? data.recentApplications.map((item) => <Link key={item.id} href={`/opportunities/${item.opportunity.id}`} className="block rounded-xl border p-4 hover:border-zameel-teal/40"><div className="flex justify-between gap-3"><strong className="line-clamp-1">{item.opportunity.title}</strong><span className="shrink-0 rounded-full bg-muted px-2 py-1 text-xs">{APPLICATION_STATUS_LABELS[item.status] ?? item.status}</span></div><p className="mt-1 text-sm text-muted-foreground">{item.opportunity.office.name} • {formatDate(item.createdAt)}</p></Link>) : <MiniEmpty text="لم تتقدم على أي فرصة بعد" href="/opportunities" label="تصفح الفرص" />}
      </Panel>
      <Panel title="طلبات التواصل" icon={<MessageSquare className="h-5 w-5" />} href="/dashboard/lawyer/contacts">
        {data.contactRequests.length ? data.contactRequests.map((item) => <Link key={item.id} href="/dashboard/lawyer/contacts" className="block rounded-xl border p-4 hover:border-zameel-teal/40"><div className="flex justify-between gap-3"><strong>{item.office.name}</strong><span className="text-xs font-bold text-zameel-teal">{CONTACT_STATUS_LABELS[item.status] ?? item.status}</span></div><p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{item.application?.opportunity.title ?? item.message ?? 'طلب تواصل'}</p></Link>) : <MiniEmpty text="لا توجد طلبات تواصل" />}
      </Panel>
      <Panel title="الإشعارات" icon={<Bell className="h-5 w-5" />} href="/dashboard/lawyer/notifications">
        {data.notifications.length ? data.notifications.map((item) => <Link key={item.id} href={item.link ?? '/dashboard/lawyer/notifications'} className={`block rounded-xl border p-4 ${item.isRead ? '' : 'border-zameel-teal/40 bg-zameel-teal/5'}`}><strong>{item.title}</strong><p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.body}</p></Link>) : <MiniEmpty text="لا توجد إشعارات" />}
      </Panel>
      <div className="grid gap-4 sm:grid-cols-2"><Link href="/opportunities" className="rounded-2xl border bg-card p-6 hover:border-zameel-teal/40"><FileText className="h-7 w-7 text-zameel-teal" /><h3 className="mt-4 font-black">فرص جديدة</h3><p className="mt-1 text-sm text-muted-foreground">ابحث في الفرص المنشورة حاليًا</p></Link><Link href="/dashboard/lawyer/saved" className="rounded-2xl border bg-card p-6 hover:border-zameel-teal/40"><Heart className="h-7 w-7 text-zameel-teal" /><h3 className="mt-4 font-black">المحفوظات</h3><p className="mt-1 text-sm text-muted-foreground">راجع الفرص التي حفظتها</p></Link></div>
    </div>
  </DashboardPageFrame>;
}
function Panel({ title, icon, href, children }: { title: string; icon: ReactNode; href: string; children: ReactNode }) { return <section className="rounded-2xl border bg-card p-5"><header className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 font-black">{icon}{title}</h2><Link href={href} className="flex items-center gap-1 text-xs font-bold text-zameel-teal">عرض الكل <ArrowLeft className="h-3 w-3" /></Link></header><div className="space-y-3">{children}</div></section>; }
function MiniEmpty({ text, href, label }: { text: string; href?: string; label?: string }) { return <div className="py-8 text-center text-sm text-muted-foreground"><p>{text}</p>{href ? <Link href={href} className="mt-3 inline-block font-bold text-zameel-teal">{label}</Link> : null}</div>; }
