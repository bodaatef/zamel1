"use client";

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Briefcase, Plus, Users } from 'lucide-react';
import { DashboardPageFrame, StatCard } from '@/components/dashboard/page-frame';
import { EmptyState, ErrorState, LoadingState } from '@/components/live/states';
import { ApiError, apiFetch, formatDate } from '@/lib/client-api';
import { APPLICATION_STATUS_LABELS, OPPORTUNITY_STATUS_LABELS, OPPORTUNITY_TYPE_LABELS } from '@/lib/zameel-labels';

interface Data { kind: 'office'; office: { id: string; name: string; verificationStatus: string; subscription: { status: string; endDate: string | null; trialEndsAt: string | null; plan: { name: string; entitlements: { key: string; value: string }[] } } | null }; membershipRole: string; stats: { activeCount: number; draftCount: number; applicationCount: number; viewsCount: number }; recentOpportunities: { id: string; title: string; type: string; status: string; applicationCount: number; viewsCount: number; createdAt: string }[]; recentApplicants: { id: string; status: string; createdAt: string; opportunity: { id: string; title: string }; lawyerProfile: { firstName: string; lastName: string; yearsOfExperience: number } }[]; }

export default function OfficeDashboard() {
 const [data,setData]=useState<Data|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const load=useCallback(async()=>{setLoading(true);setError('');try{const p=await apiFetch<Data>('/api/dashboard');setData(p.data??null)}catch(v){setError(v instanceof ApiError?v.message:'تعذر تحميل لوحة المكتب')}finally{setLoading(false)}},[]);
 useEffect(()=>{void load()},[load]);
 if(loading)return <DashboardPageFrame type="office" title="لوحة المكتب"><LoadingState /></DashboardPageFrame>;
 if(error)return <DashboardPageFrame type="office" title="لوحة المكتب"><ErrorState message={error} retry={()=>void load()} /></DashboardPageFrame>;
 if(!data)return <DashboardPageFrame type="office" title="لوحة المكتب"><EmptyState title="المكتب غير موجود" /></DashboardPageFrame>;
 return <DashboardPageFrame type="office" title={data.office.name} description="إدارة الفرص والمتقدمين من بيانات المنصة الفعلية" actions={<Link href="/dashboard/office/opportunities/new" className="inline-flex h-11 items-center gap-2 rounded-xl bg-zameel-teal px-4 font-bold text-white"><Plus className="h-4 w-4" />نشر فرصة</Link>}>
   <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="فرص منشورة" value={data.stats.activeCount}/><StatCard label="مسودات ومراجعة" value={data.stats.draftCount}/><StatCard label="إجمالي المتقدمين" value={data.stats.applicationCount}/><StatCard label="مشاهدات الفرص" value={data.stats.viewsCount}/></div>
   {data.office.subscription ? <div className="mt-5 rounded-2xl border bg-card p-4 text-sm"><strong>الخطة: {data.office.subscription.plan.name}</strong><span className="mr-3 text-muted-foreground">الحالة: {data.office.subscription.status}{data.office.subscription.endDate ? ` • حتى ${formatDate(data.office.subscription.endDate)}` : ''}</span></div> : <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">لا يوجد اشتراك مرتبط بالمكتب. النشر يظل مسودة حتى تفعيل الخطة وسياسة الإدارة.</div>}
   <div className="mt-6 grid gap-6 xl:grid-cols-2">
    <section className="rounded-2xl border bg-card p-5"><header className="mb-4 flex justify-between"><h2 className="flex items-center gap-2 font-black"><Briefcase className="h-5 w-5"/>آخر الفرص</h2><Link href="/dashboard/office/opportunities" className="text-xs font-bold text-zameel-teal">عرض الكل</Link></header><div className="space-y-3">{data.recentOpportunities.length?data.recentOpportunities.map(o=><Link key={o.id} href={`/opportunities/${o.id}`} className="block rounded-xl border p-4 hover:border-zameel-teal/40"><div className="flex justify-between gap-2"><strong className="line-clamp-1">{o.title}</strong><span className="text-xs">{OPPORTUNITY_STATUS_LABELS[o.status]??o.status}</span></div><p className="mt-1 text-sm text-muted-foreground">{OPPORTUNITY_TYPE_LABELS[o.type]??o.type} • {o.applicationCount} متقدم • {o.viewsCount} مشاهدة</p></Link>):<p className="py-8 text-center text-sm text-muted-foreground">لم يتم إنشاء فرص بعد</p>}</div></section>
    <section className="rounded-2xl border bg-card p-5"><header className="mb-4 flex justify-between"><h2 className="flex items-center gap-2 font-black"><Users className="h-5 w-5"/>آخر المتقدمين</h2><Link href="/dashboard/office/applicants" className="flex items-center gap-1 text-xs font-bold text-zameel-teal">عرض الكل <ArrowLeft className="h-3 w-3"/></Link></header><div className="space-y-3">{data.recentApplicants.length?data.recentApplicants.map(a=><Link key={a.id} href={`/dashboard/office/applicants?application=${a.id}`} className="block rounded-xl border p-4 hover:border-zameel-teal/40"><div className="flex justify-between gap-2"><strong>{a.lawyerProfile.firstName} {a.lawyerProfile.lastName}</strong><span className="text-xs">{APPLICATION_STATUS_LABELS[a.status]??a.status}</span></div><p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{a.opportunity.title} • خبرة {a.lawyerProfile.yearsOfExperience} سنة</p></Link>):<p className="py-8 text-center text-sm text-muted-foreground">لا يوجد متقدمون بعد</p>}</div></section>
   </div>
 </DashboardPageFrame>;
}
