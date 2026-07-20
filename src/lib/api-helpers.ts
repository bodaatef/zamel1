/**
 * Shared API helpers — response format, error handling, Zod integration
 */

import { NextResponse } from 'next/server';

// ==================== RESPONSES ====================

export function apiOk(data: Record<string, unknown>, status = 200) {
  const res = NextResponse.json({ success: true, ...data }, { status });
  res.headers.set('X-Content-Type-Options', 'nosniff');
  return res;
}

export function apiErr(error: string, status: 400 | 401 | 403 | 404 | 409 | 422 | 429 | 500 = 400) {
  const res = NextResponse.json({ success: false, error }, { status });
  res.headers.set('X-Content-Type-Options', 'nosniff');
  return res;
}

export function apiPaginated(
  data: unknown[],
  total: number,
  page: number,
  limit: number,
) {
  return apiOk({
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  });
}

// ==================== PAGINATION ====================

export function parsePagination(searchParams: URLSearchParams) {
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

// ==================== QUERY FILTERS ====================

export function parseOpportunityFilters(searchParams: URLSearchParams) {
  const where: Record<string, unknown> = {};

  const type = searchParams.get('type');
  if (type) where.type = type;

  const status = searchParams.get('status');
  if (status) where.status = status;

  const workMode = searchParams.get('workMode');
  if (workMode) where.workMode = workMode;

  const governorateId = searchParams.get('governorateId');
  if (governorateId) where.governorateId = governorateId;

  const cityId = searchParams.get('cityId');
  if (cityId) where.cityId = cityId;

  const officeId = searchParams.get('officeId');
  if (officeId) where.officeId = officeId;

  const search = searchParams.get('q');
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { titleEn: { contains: search } },
      { description: { contains: search } },
    ];
  }

  return where;
}

// ==================== COMMON INCLUDES ====================

export const OPPORTUNITY_PUBLIC_INCLUDE = {
  office: {
    select: {
      id: true,
      name: true,
      nameEn: true,
      slug: true,
      logoUrl: true,
      governorate: { select: { id: true, name: true, nameEn: true } },
    },
  },
  governorate: { select: { id: true, name: true, nameEn: true } },
  city: { select: { id: true, name: true, nameEn: true } },
  practiceAreas: { select: { practiceArea: { select: { id: true, name: true } } } },
  skills: { select: { skill: { select: { id: true, name: true } } } },
};
