import { NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [opportunities, offices, lawyers] = await Promise.all([
      db.opportunity.count({ where: { status: 'PUBLISHED', deletedAt: null } }),
      db.office.count({ where: { isActive: true, deletedAt: null } }),
      db.user.count({
        where: {
          role: { in: [
            UserRole.LAW_STUDENT,
            UserRole.LAW_GRADUATE,
            UserRole.TRAINEE_LAWYER,
            UserRole.REGISTERED_LAWYER,
          ] },
          isActive: true,
          deletedAt: null,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: { opportunities, offices, lawyers },
    }, { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } });
  } catch (error) {
    console.error('[PLATFORM] Public stats error:', error);
    return NextResponse.json(
      { success: false, error: 'تعذر تحميل إحصائيات المنصة' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
