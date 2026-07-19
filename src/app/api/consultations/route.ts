import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/consultations - Create a new consultation request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      lawyerId,
      type,
      title,
      description,
      durationMinutes,
      scheduledAt,
      meetingType,
      clientNotes,
    } = body;

    // Validate required fields
    if (!lawyerId || !type || !title) {
      return NextResponse.json(
        { success: false, error: "حقول إلزامية ناقصة" },
        { status: 400 }
      );
    }

    // Mock platform commission settings (in production, get from DB)
    const platformCommission = {
      percentage: 15, // 15% platform fee
      fixedFee: 5, // 5 EGP fixed fee per consultation
    };

    // Calculate pricing based on lawyer and duration
    const basePrices: Record<string, { price30Min: number; price60Min: number }> = {
      "lawyer-1": { price30Min: 150, price60Min: 250 },
      "lawyer-2": { price30Min: 120, price60Min: 200 },
      "lawyer-3": { price30Min: 200, price60Min: 350 },
      "lawyer-4": { price30Min: 100, price60Min: 175 },
      "lawyer-5": { price30Min: 300, price60Min: 500 },
      "lawyer-6": { price30Min: 130, price60Min: 220 },
    };

    const lawyerPricing = basePrices[lawyerId] || { price30Min: 150, price60Min: 250 };
    const basePrice = (durationMinutes || 30) <= 30 
      ? lawyerPricing.price30Min 
      : lawyerPricing.price60Min;

    // Calculate fees
    const platformFee = (basePrice * platformCommission.percentage / 100) + platformCommission.fixedFee;
    const lawyerEarnings = basePrice - platformFee;
    const totalPrice = basePrice;

    // Create consultation record (mock - in production, use actual user IDs)
    const consultation = {
      id: `consult-${Date.now()}`,
      clientId: "user-current", // Would be actual logged-in user ID
      lawyerId,
      lawyerProfileId: lawyerId,
      type,
      status: "PENDING",
      title,
      description: description || null,
      scheduledAt: scheduledAt || null,
      durationMinutes: durationMinutes || 30,
      basePrice,
      platformFee: Math.round(platformFee * 100) / 100,
      lawyerEarnings: Math.round(lawyerEarnings * 100) / 100,
      totalPrice,
      currency: "EGP",
      paymentStatus: "PENDING",
      meetingType: meetingType || "chat",
      clientNotes: clientNotes || null,
      createdAt: new Date().toISOString(),
    };

    // In production, this would save to database:
    // await db.consultation.create({ data: consultation });

    return NextResponse.json({
      success: true,
      data: {
        consultation,
        paymentBreakdown: {
          basePrice,
          platformFee: Math.round(platformFee * 100) / 100,
          lawyerEarnings: Math.round(lawyerEarnings * 100) / 100,
          totalPrice,
          platformPercentage: `${platformCommission.percentage}%`,
        },
        message: "تم إنشاء طلب الاستشارة بنجاح",
        nextStep: "payment",
      },
    });
  } catch (error) {
    console.error("Error creating consultation:", error);
    return NextResponse.json(
      { success: false, error: "حدث خطأ في إنشاء الاستشارة" },
      { status: 500 }
    );
  }
}

// GET /api/consultations - Get user's consultations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    // Mock consultations for current user
    const consultations = [
      {
        id: "consult-1",
        lawyer: {
          id: "lawyer-1",
          name: "أحمد محمود عبد العليم",
          title: "محامي بالنقض",
          avatar: null,
        },
        type: "LEGAL_ADVICE",
        status: "COMPLETED",
        title: "استشارة حول عقد شركة تضامن",
        scheduledAt: "2025-01-15T14:00:00Z",
        completedAt: "2025-01-15T14:35:00Z",
        durationMinutes: 35,
        totalPrice: 250,
        currency: "EGP",
        rating: 5,
        review: "محامي ممتاز، أعطاني نصائح قيمة جداً",
        createdAt: "2025-01-14T10:00:00Z",
      },
      {
        id: "consult-2",
        lawyer: {
          id: "lawyer-2",
          name: "سارة حسن إبراهيم",
          title: "مستشارة قانونية",
          avatar: null,
        },
        type: "FAMILY_LAW",
        status: "IN_PROGRESS",
        title: "استشارة في قضية حضانة",
        scheduledAt: "2025-01-20T16:00:00Z",
        durationMinutes: 30,
        totalPrice: 120,
        currency: "EGP",
        createdAt: "2025-01-18T09:00:00Z",
      },
    ];

    let filteredConsultations = consultations;
    if (status && status !== "all") {
      filteredConsultations = consultations.filter(c => c.status === status);
    }

    return NextResponse.json({
      success: true,
      data: {
        consultations: filteredConsultations,
        total: filteredConsultations.length,
      },
    });
  } catch (error) {
    console.error("Error fetching consultations:", error);
    return NextResponse.json(
      { success: false, error: "حدث خطأ في جلب الاستشارات" },
      { status: 500 }
    );
  }
}
