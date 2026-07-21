import {
  BarDegree,
  CompensationType,
  OpportunityStatus,
  OpportunityType,
  WorkMode,
} from '@prisma/client';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [governorates, practiceAreas, skills] = await Promise.all([
      db.governorate.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
        select: {
          id: true,
          name: true,
          nameEn: true,
          code: true,
          cities: {
            where: { isActive: true },
            orderBy: { order: 'asc' },
            select: { id: true, name: true, nameEn: true },
          },
        },
      }),
      db.practiceArea.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
        select: { id: true, name: true, nameEn: true },
      }),
      db.skill.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
        select: { id: true, name: true, nameEn: true, practiceAreaId: true },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        governorates,
        practiceAreas,
        skills,
        enums: {
          opportunityTypes: Object.values(OpportunityType),
          opportunityStatuses: Object.values(OpportunityStatus),
          workModes: Object.values(WorkMode),
          compensationTypes: Object.values(CompensationType),
          barDegrees: Object.values(BarDegree),
        },
      },
    }, { headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600' } });
  } catch (error) {
    console.error('[REFERENCE] GET error:', error);
    return NextResponse.json({ success: false, error: 'تعذر تحميل البيانات المرجعية' }, { status: 500 });
  }
}
