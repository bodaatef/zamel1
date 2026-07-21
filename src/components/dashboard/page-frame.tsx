import { ReactNode } from 'react';
import { DashboardSidebar } from '@/components/dashboard/sidebar';

export function DashboardPageFrame({ type, title, description, actions, children }: { type: 'lawyer' | 'office' | 'admin'; title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
  return <div className="min-h-screen bg-muted/25"><DashboardSidebar type={type} /><main className="px-4 py-6 pb-24 lg:mr-64 lg:px-7 lg:pb-8"><header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-2xl font-black text-zameel-navy dark:text-zameel-sand">{title}</h1>{description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}</div>{actions}</header>{children}</main></div>;
}

export function StatCard({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return <div className="rounded-2xl border bg-card p-5 shadow-sm"><p className="text-sm font-semibold text-muted-foreground">{label}</p><p className="mt-2 text-3xl font-black text-zameel-navy dark:text-zameel-sand">{value}</p>{note ? <p className="mt-1 text-xs text-muted-foreground">{note}</p> : null}</div>;
}
