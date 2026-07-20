"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import {
  Search,
  MapPin,
  Star,
  Briefcase,
  Filter,
  UserCheck,
  MessageSquare,
  Bookmark,
  Award,
  Clock,
  Shield,
} from "lucide-react";

const candidates = [
  {
    id: "1",
    name: "أحمد عبدالفتاح حسن",
    avatar: "أ",
    specialization: "قانون تجاري",
    experience: "8 سنوات",
    location: "القاهرة، مدينة نصر",
    rating: 4.9,
    reviews: 24,
    barDegree: "ناظر",
    verified: true,
    skills: ["عقود تجارية", "تحكيم دولي", "مساهمات"],
    lastActive: "منذ ساعتين",
    available: true,
  },
  {
    id: "2",
    name: "منى سعيد محمد",
    avatar: "م",
    specialization: "قانون أسرة",
    experience: "5 سنوات",
    location: "الجيزة، الدقي",
    rating: 4.7,
    reviews: 18,
    barDegree: "قابل",
    verified: true,
    skills: ["أحوال شخصية", "تطليق", "نفقات"],
    lastActive: "منذ 4 ساعات",
    available: true,
  },
  {
    id: "3",
    name: "ياسر محمد إبراهيم",
    avatar: "ي",
    specialization: "قانون جنائي",
    experience: "12 سنة",
    location: "القاهرة، وسط البلد",
    rating: 4.8,
    reviews: 35,
    barDegree: "ناظر",
    verified: true,
    skills: ["جنايات", "جنح", "محاكمة عسكرية"],
    lastActive: "منذ يوم",
    available: false,
  },
  {
    id: "4",
    name: "هبة الله علي منصور",
    avatar: "ه",
    specialization: "ملكية فكرية",
    experience: "3 سنوات",
    location: "الإسكندرية، سيدي جابر",
    rating: 4.4,
    reviews: 9,
    barDegree: "قابل",
    verified: false,
    skills: ["براءات اختراع", "علامات تجارية", "حقوق مؤلف"],
    lastActive: "منذ 3 أيام",
    available: true,
  },
  {
    id: "5",
    name: "طارق ناصر الجميلي",
    avatar: "ط",
    specialization: "قانون عمل",
    experience: "6 سنوات",
    location: "القاهرة، التجمع الخامس",
    rating: 4.6,
    reviews: 15,
    barDegree: "قابل",
    verified: true,
    skills: ["عقود عمل", "تأمينات اجتماعية", "فصل تعسفي"],
    lastActive: "منذ 5 ساعات",
    available: true,
  },
  {
    id: "6",
    name: "داليا عادل شريف",
    avatar: "د",
    specialization: "عقارات",
    experience: "4 سنوات",
    location: "الجيزة، 6 أكتوبر",
    rating: 4.3,
    reviews: 11,
    barDegree: "قابل",
    verified: true,
    skills: ["太阳城", "تمليك", "إيجار تجاري"],
    lastActive: "منذ يوم",
    available: true,
  },
  {
    id: "7",
    name: "عمرو حسين فتحي",
    avatar: "ع",
    specialization: "تحكيم دولي",
    experience: "10 سنوات",
    location: "القاهرة،>New Cairo",
    rating: 4.9,
    reviews: 28,
    barDegree: "ناظر",
    verified: true,
    skills: ["تحكيم تجاري دولي", "ICSID", "SCCA"],
    lastActive: "منذ 6 ساعات",
    available: true,
  },
  {
    id: "8",
    name: "رنا خالد الشافعي",
    avatar: "ر",
    specialization: "قانون تجاري",
    experience: "2 سنة",
    location: "الإسكندرية، الشاطبي",
    rating: 4.1,
    reviews: 6,
    barDegree: "مبزّز",
    verified: false,
    skills: ["شركات", "عقود", "قانون رقمي"],
    lastActive: "منذ يومين",
    available: true,
  },
];

export default function CandidatesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [specialization, setSpecialization] = useState("all");
  const [experience, setExperience] = useState("all");
  const [location, setLocation] = useState("all");

  const filtered = candidates.filter((c) => {
    const matchesSearch =
      searchQuery === "" ||
      c.name.includes(searchQuery) ||
      c.specialization.includes(searchQuery);
    const matchesSpec =
      specialization === "all" || c.specialization === specialization;
    const matchesExp =
      experience === "all" ||
      (experience === "junior" && parseInt(c.name) <= 3) ||
      (experience === "mid" &&
        parseInt(c.experience) >= 3 &&
        parseInt(c.experience) <= 7) ||
      (experience === "senior" && parseInt(c.experience) >= 8);
    return matchesSearch && matchesSpec && matchesExp;
  });

  const specializations = [
    "قانون تجاري",
    "قانون مدني",
    "قانون جنائي",
    "قانون عمل",
    "تحكيم دولي",
    "ملكية فكرية",
    "عقارات",
    "قانون أسرة",
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="office" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-zameel-navy">
            البحث عن مرشحين
          </h1>
          <p className="text-muted-foreground">
            تصفى قاعدة بيانات المحامين لاكتشاف أفضل المرشحين
          </p>
        </div>

        {/* Search & Filters */}
        <Card className="mb-6">
          <CardContent className="p-4 space-y-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="ابحث بالاسم أو التخصص..."
                className="pr-10 h-11 text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Select value={specialization} onValueChange={setSpecialization}>
                <SelectTrigger>
                  <Filter className="w-4 h-4 ml-2" />
                  <SelectValue placeholder="التخصص" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع التخصصات</SelectItem>
                  {specializations.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={experience} onValueChange={setExperience}>
                <SelectTrigger>
                  <Clock className="w-4 h-4 ml-2" />
                  <SelectValue placeholder="الخبرة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع مستويات الخبرة</SelectItem>
                  <SelectItem value="junior">مبتدئ (0-3 سنوات)</SelectItem>
                  <SelectItem value="mid">متوسط (3-7 سنوات)</SelectItem>
                  <SelectItem value="senior">متقدم (8+ سنوات)</SelectItem>
                </SelectContent>
              </Select>

              <Select value={location} onValueChange={setLocation}>
                <SelectTrigger>
                  <MapPin className="w-4 h-4 ml-2" />
                  <SelectValue placeholder="الموقع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع المحافظات</SelectItem>
                  <SelectItem value="cairo">القاهرة</SelectItem>
                  <SelectItem value="giza">الجيزة</SelectItem>
                  <SelectItem value="alexandria">الإسكندرية</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            عرض <span className="font-bold text-foreground">{filtered.length}</span> مرشح
          </p>
        </div>

        {/* Candidates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.length > 0 ? (
            filtered.map((candidate) => (
              <Card
                key={candidate.id}
                className="hover:shadow-md transition-shadow"
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white text-xl font-bold shrink-0 relative">
                      {candidate.avatar}
                      {candidate.available && (
                        <div className="absolute -bottom-0.5 -left-0.5 w-4 h-4 rounded-full bg-green-500 border-2 border-white" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-bold text-sm">{candidate.name}</h3>
                        {candidate.verified && (
                          <Badge
                            variant="secondary"
                            className="text-[10px] px-1.5 bg-blue-100 text-blue-700"
                          >
                            <Shield className="w-3 h-3 ml-0.5" />
                            موثق
                          </Badge>
                        )}
                        {candidate.available ? (
                          <Badge
                            variant="secondary"
                            className="text-[10px] px-1.5 bg-green-100 text-green-700"
                          >
                            متاح
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="text-[10px] px-1.5"
                          >
                            غير متاح
                          </Badge>
                        )}
                      </div>

                      <p className="text-sm text-zameel-teal font-medium">
                        {candidate.specialization}
                      </p>

                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3 h-3" />
                          {candidate.experience}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {candidate.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          {candidate.barDegree}
                        </span>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-bold text-sm">
                            {candidate.rating}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            ({candidate.reviews} تقييم)
                          </span>
                        </div>
                      </div>

                      {/* Skills */}
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {candidate.skills.map((skill) => (
                          <Badge
                            key={skill}
                            variant="secondary"
                            className="text-[10px] px-2 py-0.5"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-4">
                        <Button
                          size="sm"
                          className="h-8 bg-zameel-teal hover:bg-zameel-teal/90 text-xs"
                        >
                          <MessageSquare className="w-3 h-3 ml-1" />
                          تواصل
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs"
                        >
                          <Bookmark className="w-3 h-3 ml-1" />
                          حفظ
                        </Button>
                        <span className="text-xs text-muted-foreground mr-auto">
                          نشط {candidate.lastActive}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="md:col-span-2">
              <Card>
                <CardContent className="py-16 text-center">
                  <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                  <h3 className="font-bold text-lg mb-2">لا توجد نتائج</h3>
                  <p className="text-muted-foreground text-sm">
                    جرب تغيير معايير البحث أو الفلترة
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
