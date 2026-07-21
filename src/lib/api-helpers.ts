import {
  OpportunityStatus,
  OpportunityType,
  Prisma,
  WorkMode,
} from '@prisma/client';
import { NextResponse } from 'next/server';

export function apiOk(data: Record<string, unknown>, status = 200) {
  const response = NextResponse.json({ success: true, ...data }, { status });
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
}
export function apiErr(error: string, status = 400) {
  const response = NextResponse.json({ success: false, error }, { status });
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
}
export function apiPaginated(data: unknown[], total: number, page: number, limit: number) {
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
export function parsePagination(searchParams: URLSearchParams) {
  const page = Math.max(1, Number.parseInt(searchParams.get('page') ?? '1', 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get('limit') ?? '20', 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

function enumValue<T extends string>(value: string | null, values: readonly T[]): T | undefined {
  return value && values.includes(value as T) ? value as T : undefined;
}

export function parseOpportunityFilters(searchParams: URLSearchParams): Prisma.OpportunityWhereInput {
  const where: Prisma.OpportunityWhereInput = {};
  const type = enumValue(searchParams.get('type'), Object.values(OpportunityType));
  const status = enumValue(searchParams.get('status'), Object.values(OpportunityStatus));
  const workMode = enumValue(searchParams.get('workMode'), Object.values(WorkMode));
  if (type) where.type = type;
  if (status) where.status = status;
  if (workMode) where.workMode = workMode;
  const governorateId = searchParams.get('governorateId')?.trim();
  const cityId = searchParams.get('cityId')?.trim();
  const officeId = searchParams.get('officeId')?.trim();
  if (governorateId) where.governorateId = governorateId;
  if (cityId) where.cityId = cityId;
  if (officeId) where.officeId = officeId;
  const search = searchParams.get('q')?.trim().slice(0, 120);
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { titleEn: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }
  return where;
}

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
} satisfies Prisma.OpportunityInclude;
