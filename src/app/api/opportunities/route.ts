import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/opportunities - Get public opportunities
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");
    const type = searchParams.get("type");
    const governorate = searchParams.get("governorate");

    const where: any = { status: "PUBLISHED" };

    if (type && type !== "all") {
      where.type = type;
    }

    if (governorate) {
      where.governorate = { name: governorate };
    }

    const [opportunities, total] = await Promise.all([
      db.opportunity.findMany({
        where,
        include: {
          officeProfile: {
            select: {
              id: true,
              name: true,
              slug: true,
              logoUrl: true,
              governorate: { select: { name: true } },
            },
          },
          governorate: { select: { name: true, nameEn: true } },
        },
        orderBy: [
          { promoted: "desc" },
          { featuredUntil: "desc" },
          { createdAt: "desc" },
        ],
        take: Math.min(limit, 50),
        skip: offset,
      }),
      db.opportunity.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        opportunities,
        total,
        limit,
        offset,
      },
    });
  } catch (error) {
    console.error("Error fetching opportunities:", error);
    return NextResponse.json(
      { success: false, error: "حدث خطأ في جلب الفرص" },
      { status: 500 }
    );
  }
}
