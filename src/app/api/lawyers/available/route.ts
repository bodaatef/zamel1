import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/lawyers/available - Get available lawyers for consultations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const specialty = searchParams.get("specialty");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const limit = parseInt(searchParams.get("limit") || "10");

    // Mock data for available lawyers (in production, this would query the DB)
    const availableLawyers = [
      {
        id: "lawyer-1",
        name: "أحمد محمود عبد العليم",
        title: "محامي بالنقض والدستورية العليا",
        specialty: "القانون التجاري والشركات",
        experience: 15,
        rating: 4.9,
        reviewCount: 127,
        price30Min: 150,
        price60Min: 250,
        currency: "ج.م",
        available: true,
        nextSlot: "اليوم - 3:00 م",
        responseTime: "خلال ساعة",
        languages: ["العربية", "الإنجليزية"],
        image: null,
        verified: true,
        casesHandled: 450,
        successRate: 94,
      },
      {
        id: "lawyer-2",
        name: "سارة حسن إبراهيم",
        title: "مستشارة قانونية",
        specialty: "الأسرة والأحوال الشخصية",
        experience: 12,
        rating: 4.8,
        reviewCount: 89,
        price30Min: 120,
        price60Min: 200,
        currency: "ج.م",
        available: true,
        nextSlot: "اليوم - 5:00 م",
        responseTime: "خلال 30 دقيقة",
        languages: ["العربية", "الفرنسية"],
        image: null,
        verified: true,
        casesHandled: 320,
        successRate: 91,
      },
      {
        id: "lawyer-3",
        name: "محمد خالد الشريف",
        title: "محامي بالاستئناف العليا",
        specialty: "القانون الجنائي",
        experience: 20,
        rating: 4.9,
        reviewCount: 203,
        price30Min: 200,
        price60Min: 350,
        currency: "ج.م",
        available: true,
        nextSlot: "غداً - 10:00 ص",
        responseTime: "خلال ساعتين",
        languages: ["العربية", "الإنجليزية"],
        image: null,
        verified: true,
        casesHandled: 680,
        successRate: 96,
      },
      {
        id: "lawyer-4",
        name: "نورا أحمد علي",
        title: "محامية متخصصة",
        specialty: "الملكية الفكرية والتكنولوجيا",
        experience: 8,
        rating: 4.7,
        reviewCount: 56,
        price30Min: 100,
        price60Min: 175,
        currency: "ج.م",
        available: true,
        nextSlot: "اليوم - 7:00 م",
        responseTime: "فوري",
        languages: ["العربية", "الإنجليزية"],
        image: null,
        verified: true,
        casesHandled: 180,
        successRate: 89,
      },
      {
        id: "lawyer-5",
        name: "عمر حسام الدين",
        title: "مستشار قانوني دولي",
        specialty: "الاستثمار والأعمال الدولية",
        experience: 18,
        rating: 4.9,
        reviewCount: 156,
        price30Min: 300,
        price60Min: 500,
        currency: "ج.م",
        available: false,
        nextSlot: "غداً - 2:00 م",
        responseTime: "خلال 4 ساعات",
        languages: ["العربية", "الإنجليزية", "الفرنسية"],
        image: null,
        verified: true,
        casesHandled: 520,
        successRate: 97,
      },
      {
        id: "lawyer-6",
        name: "فاطمة الزهراء محمد",
        title: "محامية بالحساب الدستوري",
        specialty: "القانون الإداري والمصالح الحكومية",
        experience: 10,
        rating: 4.8,
        reviewCount: 74,
        price30Min: 130,
        price60Min: 220,
        currency: "ج.م",
        available: true,
        nextSlot: "اليوم - 4:30 م",
        responseTime: "خلساعة",
        languages: ["العربية"],
        image: null,
        verified: true,
        casesHandled: 290,
        successRate: 92,
      },
    ];

    // Filter by specialty if provided
    let filteredLawyers = availableLawyers;
    if (specialty && specialty !== "all") {
      filteredLawyers = filteredLawyers.filter(
        (lawyer) => lawyer.specialty.includes(specialty) || lawyer.specialty.includes(specialty === "تجاري" ? "تجاري" : specialty)
      );
    }

    // Filter by price range
    if (minPrice) {
      filteredLawyers = filteredLawyers.filter(
        (lawyer) => lawyer.price30Min >= parseFloat(minPrice)
      );
    }
    if (maxPrice) {
      filteredLawyers = filteredLawyers.filter(
        (lawyer) => lawyer.price30Min <= parseFloat(maxPrice)
      );
    }

    // Sort by rating and availability
    filteredLawyers.sort((a, b) => {
      if (a.available && !b.available) return -1;
      if (!a.available && b.available) return 1;
      return b.rating - a.rating;
    });

    // Limit results
    const limitedLawyers = filteredLawyers.slice(0, limit);

    return NextResponse.json({
      success: true,
      data: {
        lawyers: limitedLawyers,
        total: filteredLawyers.length,
        filters: {
          specialty,
          minPrice,
          maxPrice,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching available lawyers:", error);
    return NextResponse.json(
      { success: false, error: "حدث خطأ في جلب بيانات المحامين" },
      { status: 500 }
    );
  }
}
