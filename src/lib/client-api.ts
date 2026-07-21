export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  [key: string]: unknown;
}

async function parseResponse<T>(response: Response): Promise<ApiEnvelope<T>> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new ApiError('استجابة غير متوقعة من الخادم', response.status);
  }
  return response.json() as Promise<ApiEnvelope<T>>;
}

export async function apiFetch<T>(
  input: string,
  init: RequestInit = {},
  retryAfterRefresh = true,
): Promise<ApiEnvelope<T>> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const response = await fetch(input, {
    ...init,
    headers,
    credentials: 'same-origin',
    cache: 'no-store',
  });

  if (response.status === 401 && retryAfterRefresh && input !== '/api/auth/refresh') {
    const refreshed = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (refreshed.ok) return apiFetch<T>(input, init, false);
  }

  const payload = await parseResponse<T>(response);
  if (!response.ok || !payload.success) {
    throw new ApiError(payload.error || 'تعذر إتمام الطلب', response.status);
  }
  return payload;
}

export function dashboardPathForRole(role: string): string {
  if (['SUPER_ADMIN', 'ADMIN', 'MODERATOR', 'SUPPORT_AGENT'].includes(role)) {
    return '/dashboard/admin';
  }
  if (['OFFICE_OWNER', 'OFFICE_RECRUITER', 'OFFICE_REVIEWER'].includes(role)) {
    return '/dashboard/office';
  }
  return '/dashboard/lawyer';
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return 'غير محدد';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'غير محدد';
  return new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium' }).format(date);
}

export function formatNumber(value: number | null | undefined): string {
  return new Intl.NumberFormat('ar-EG').format(value ?? 0);
}
