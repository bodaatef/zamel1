import type { ReactNode } from 'react';

export function LoadingState({ label = 'جاري التحميل...' }: { label?: string }) {
  return (
    <div className="flex min-h-[240px] items-center justify-center" role="status" aria-live="polite">
      <div className="text-center">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-zameel-teal/20 border-t-zameel-teal" />
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="mx-auto my-8 max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-900" role="alert">
      <p className="font-semibold">تعذر إتمام العملية</p>
      <p className="mt-2 text-sm">{message}</p>
      {retry ? (
        <button type="button" onClick={retry} className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800">
          إعادة المحاولة
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
      <p className="text-lg font-bold text-zameel-navy dark:text-zameel-sand">{title}</p>
      {description ? <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function StatusPill({ label, className = '' }: { label: string; className?: string }) {
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${className}`}>{label}</span>;
}
