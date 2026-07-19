import { NextResponse } from "next/server";

// GET /api/consultations/commission - Get platform commission info
export async function GET() {
  try {
    // Platform commission settings (in production, this would come from DB)
    const commissionSettings = {
      defaultPercentage: 15, // 15% goes to platform
      fixedFee: 5, // Fixed 5 EGP fee per consultation
      minFee: 0,
      maxFee: 500,
      
      // Example breakdown for a 200 EGP consultation
      exampleBreakdown: {
        clientPays: 200,
        platformFee: 35, // (200 * 0.15) + 5
        lawyerReceives: 165, // 200 - 35
        effectiveRate: "17.5%", // Actual platform percentage
      },

      // Benefits included in platform fee
      benefits: [
        "معالجة آمنة للمدفوعات",
        "دعم فني على مدار الساعة",
        "حماية للطرفين (العميل والمحامي)",
        "تقنية الاجتماعات المرئية",
        "إدارة الملفات والمستندات",
        "نظام التقييم والمراجعة",
      ],

      // Payout schedule for lawyers
      payoutSchedule: {
        frequency: "أسبوعي",
        processingTime: "2-3 أيام عمل",
        minimumPayout: 100,
        methods: ["تحويل بنكي", "محفظة إلكترونية", "Vodafone Cash"],
      },
    };

    return NextResponse.json({
      success: true,
      data: commissionSettings,
    });
  } catch (error) {
    console.error("Error fetching commission info:", error);
    return NextResponse.json(
      { success: false, error: "حدث خطأ في جلب معلومات العمولة" },
      { status: 500 }
    );
  }
}
