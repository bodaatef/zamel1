"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bell, Briefcase, FileText, Heart, LayoutDashboard, LogOut, MessageSquare, Plus, Scale, Settings, User, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { dashboardPathForRole } from '@/lib/client-api';

type DashboardType = 'lawyer' | 'office' | 'admin';
interface OfficeContext { officeId: string; role: string; office: { name: string } }
interface CurrentUser { name: string; role: string; baseRole: string; avatarUrl: string | null }
interface AuthPayload { user: CurrentUser; officeId: string | null; officeContexts: OfficeContext[] }
interface Item { title: string; href: string; icon: typeof LayoutDashboard }

const items: Record<DashboardType, Item[]> = {
  lawyer: [
    { title: 'لوحة التحكم', href: '/dashboard/lawyer', icon: LayoutDashboard }, { title: 'الملف الشخصي', href: '/dashboard/lawyer/profile', icon: User },
    { title: 'تصفح الفرص', href: '/opportunities', icon: Briefcase }, { title: 'طلباتي', href: '/dashboard/lawyer/applications', icon: FileText },
    { title: 'المحفوظات', href: '/dashboard/lawyer/saved', icon: Heart }, { title: 'طلبات التواصل', href: '/dashboard/lawyer/contacts', icon: MessageSquare },
    { title: 'الإشعارات', href: '/dashboard/lawyer/notifications', icon: Bell },
  ],
  office: [
    { title: 'لوحة التحكم', href: '/dashboard/office', icon: LayoutDashboard }, { title: 'ملف المكتب', href: '/dashboard/office/profile', icon: Scale },
    { title: 'نشر فرصة', href: '/dashboard/office/opportunities/new', icon: Plus }, { title: 'إعلانات المكتب', href: '/dashboard/office/opportunities', icon: Briefcase },
    { title: 'المتقدمون', href: '/dashboard/office/applicants', icon: Users }, { title: 'طلبات التواصل', href: '/dashboard/office/contacts', icon: MessageSquare }, { title: 'البحث عن مرشحين', href: '/dashboard/office/candidates', icon: User },
    { title: 'فريق المكتب', href: '/dashboard/office/team', icon: Users }, { title: 'الاشتراك', href: '/dashboard/office/subscription', icon: Settings },
  ],
  admin: [
    { title: 'نظرة عامة', href: '/dashboard/admin', icon: LayoutDashboard }, { title: 'المستخدمون', href: '/dashboard/admin/users', icon: Users },
    { title: 'مراجعة الفرص', href: '/dashboard/admin/opportunities', icon: Briefcase }, { title: 'البلاغات', href: '/dashboard/admin/reports', icon: FileText },
    { title: 'سجل التدقيق', href: '/dashboard/admin/audit-log', icon: FileText }, { title: 'إعدادات المنصة', href: '/dashboard/admin/settings', icon: Settings },
  ],
};

export function DashboardSidebar({ type }: { type: DashboardType }) {
  const pathname = usePathname();
  const [auth, setAuth] = useState<AuthPayload | null>(null);
  const [switching, setSwitching] = useState(false);
  useEffect(() => { void fetch('/api/auth', { cache: 'no-store', credentials: 'same-origin' }).then((response) => response.ok ? response.json() : null).then((payload) => setAuth(payload?.data ?? null)).catch(() => undefined); }, []);
  async function logout() { await fetch('/api/auth', { method: 'DELETE', credentials: 'same-origin' }).catch(() => undefined); window.location.href = '/'; }
  async function switchContext(officeId: string | null) {
    setSwitching(true);
    try {
      const response = await fetch('/api/auth/context', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ officeId }) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? 'تعذر تغيير سياق الحساب');
      window.location.href = dashboardPathForRole(payload.data.role);
    } catch (error) { window.alert(error instanceof Error ? error.message : 'تعذر تغيير سياق الحساب'); setSwitching(false); }
  }
  const user = auth?.user ?? null;
  const visibleItems = type !== 'admin' ? items[type] : filterAdminItems(items.admin, user?.role);
  const hasPersonalContext = Boolean(user && ['LAW_STUDENT', 'LAW_GRADUATE', 'TRAINEE_LAWYER', 'REGISTERED_LAWYER'].includes(user.baseRole));
  const otherOffices = (auth?.officeContexts ?? []).filter((context) => context.officeId !== auth?.officeId);
  return <>
    <aside className="fixed bottom-0 right-0 top-16 z-40 hidden w-64 flex-col border-l bg-card lg:flex">
      <div className="border-b p-4"><Link href={user ? dashboardPathForRole(user.role) : '/'} className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-zameel-teal font-black text-white">{user?.name?.trim()?.[0] ?? 'ز'}</span><span className="min-w-0"><strong className="block truncate text-sm">{user?.name ?? 'جاري التحميل'}</strong><small className="block truncate text-muted-foreground">{roleLabel(user?.role)}</small></span></Link></div>
      {(hasPersonalContext && auth?.officeId || otherOffices.length > 0) ? <div className="space-y-2 border-b p-3"><p className="text-xs font-bold text-muted-foreground">تبديل مساحة العمل</p>{hasPersonalContext && auth?.officeId ? <button disabled={switching} onClick={() => void switchContext(null)} className="w-full rounded-lg border px-3 py-2 text-right text-xs font-bold hover:bg-muted">الحساب المهني الشخصي</button> : null}{otherOffices.map((context) => <button key={context.officeId} disabled={switching} onClick={() => void switchContext(context.officeId)} className="w-full truncate rounded-lg border px-3 py-2 text-right text-xs font-bold hover:bg-muted">{context.office.name}</button>)}</div> : null}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">{visibleItems.map((item) => { const active = item.href === '/opportunities' ? pathname.startsWith('/opportunities') : pathname === item.href || pathname.startsWith(`${item.href}/`); return <Link key={item.href} href={item.href} className={cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition', active ? 'bg-zameel-teal text-white' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}><item.icon className="h-5 w-5" />{item.title}</Link>; })}</nav>
      <button type="button" onClick={() => void logout()} className="m-3 flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"><LogOut className="h-5 w-5" />تسجيل الخروج</button>
    </aside>
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-around border-t bg-card px-1 py-2 lg:hidden">{visibleItems.slice(0, 5).map((item) => <Link key={item.href} href={item.href} className={cn('flex min-w-0 flex-1 flex-col items-center gap-1 px-1 text-[10px]', pathname === item.href ? 'text-zameel-teal' : 'text-muted-foreground')}><item.icon className="h-5 w-5" /><span className="max-w-full truncate">{item.title}</span></Link>)}</nav>
  </>;
}

function roleLabel(role?: string) { const labels: Record<string, string> = { SUPER_ADMIN: 'مدير المنصة', ADMIN: 'إدارة المنصة', MODERATOR: 'مراجع محتوى', SUPPORT_AGENT: 'دعم فني', OFFICE_OWNER: 'مالك المكتب', OFFICE_RECRUITER: 'مسؤول توظيف', OFFICE_REVIEWER: 'مراجع طلبات', REGISTERED_LAWYER: 'محامٍ مقيد', TRAINEE_LAWYER: 'محامٍ تحت التدريب', LAW_GRADUATE: 'خريج حقوق', LAW_STUDENT: 'طالب حقوق' }; return role ? labels[role] ?? role : 'حساب زميل'; }
function filterAdminItems(all: Item[], role?: string): Item[] { if (role === 'SUPPORT_AGENT') return all.filter((item) => ['/dashboard/admin', '/dashboard/admin/reports'].includes(item.href)); if (role === 'MODERATOR') return all.filter((item) => ['/dashboard/admin', '/dashboard/admin/opportunities', '/dashboard/admin/reports'].includes(item.href)); return role ? all : all.filter((item) => item.href === '/dashboard/admin'); }
