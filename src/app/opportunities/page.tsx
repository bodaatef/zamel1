"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Slider,
} from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Search,
  MapPin,
  Briefcase,
  Clock,
  Filter,
  SlidersHorizontal,
  ChevronLeft,
  Heart,
  Star,
  Grid3X3,
  List,
} from "lucide-react";

// Mock data
const mockOpportunities = [
  {
    id: "1",
    title: "محامي متدرب - قسم العقود التجارية",
    officeName: "مكتب الأستاذ أحمد محمود للمحاماة",
    officeLogo: null,
    type: "FULL_TIME_JOB",
    typeLabel: "دوام كامل",
    location: "القاهرة الجديدة",
    governorate: "القاهرة",
    salaryMin: 8000,
    salaryMax: 12000,
    currency: "ج.م",
    postedAt: "منذ يومين",
    isRemote: false,
    featured: true,
    practiceAreas: ["قانون تجاري", "عقود"],
    experienceRequired: 0,
    description: "نبحث عن محامي متدرب للانضمام لفريق قسم العقود التجارية...",
  },
  {
    id: "2",
    title: "تغطية جلسات - محاكم الجيزة الابتدائية",
    officeName: "شركة المستقبل القانوني",
    officeLogo: null,
    type: "COURT_COVERAGE",
    typeLabel: "تغطية جلسات",
    location: "الجيزة",
    governorate: "الجيزة",
    salaryMin: 300,
    salaryMax: 500,
    currency: "ج.م/جلسة",
    postedAt: "منذ 3 أيام",
    isRemote: false,
    featured: true,
    practiceAreas: ["قضائي", "جنائي"],
    experienceRequired: 2,
    description: "نحتاج محامين لتغطية جلسات في محاكم الجيزة...",
  },
  {
    id: "3",
    title: "تدريب صيفي لطلاب الحقوق",
    officeName: "المجموعة القانونية المتحدة",
    officeLogo: null,
    type: "INTERNSHIP",
    typeLabel: "تدريب",
    location: "سموحة، الإسكندرية",
    governorate: "الإسكندرية",
    salaryMin: 0,
    salaryMax: 0,
    currency: "بدل حضور",
    postedAt: "منذ أسبوع",
    isRemote: false,
    featured: false,
    practiceAreas: ["تدريب"],
    experienceRequired: 0,
    description: "برنامج تدريب صيفي لطلاب الحقوق في السنوات النهائية...",
  },
  {
    id: "4",
    title: "محامي قسم التحكيم الدولي",
    officeName: "مكتب الشركاء القانونيين",
    officeLogo: null,
    type: "FULL_TIME_JOB",
    typeLabel: "دوام كامل",
    location: "مدينة نصر، القاهرة",
    governorate: "القاهرة",
    salaryMin: 15000,
    salaryMax: 25000,
    currency: "ج.م",
    postedAt: "منذ 5 أيام",
    isRemote: true,
    featured: true,
    practiceAreas: ["تحكيم دولي", "تجاري"],
    experienceRequired: 5,
    description: "نبحث عن محامي ذو خبرة في مجال التحكيم الدولي...",
  },
  {
    id: "5",
    title: "باحث قانوني - بدوام جزئي",
    officeName: "مركز الدراسات القانونية",
    officeLogo: null,
    type: "PART_TIME_JOB",
    typeLabel: "بدوام جزئي",
    location: "الدقي، الجيزة",
    governorate: "الجيزة",
    salaryMin: 5000,
    salaryMax: 8000,
    currency: "ج.م",
    postedAt: "منذ أسبوع",
    isRemote: true,
    featured: false,
    practiceAreas: ["بحث قانوني", "أكاديمي"],
    experienceRequired: 1,
    description: "نحتاج باحث قانوني للعمل على مشاريع بحثية...",
  },
  {
    id: "6",
    title: "صائغ عقود - عقارات وتشييد",
    officeName: "مجموعة العمران القانونية",
    officeLogo: null,
    type: "FULL_TIME_JOB",
    typeLabel: "دوام كامل",
    location: "العاصمة الإدارية",
    governorate: "القاهرة",
    salaryMin: 12000,
    salaryMax: 18000,
    currency: "ج.م",
    postedAt: "منذ 10 أيام",
    isRemote: false,
    featured: false,
    practiceAreas: ["عقارات", "عقود", "تشييد"],
    experienceRequired: 3,
    description: "فرصة لصائغ عقود متخصص في قطاع العقارات والتشييد...",
  },
  {
    id: "7",
    title: "محامي ملكية فكرية",
    officeName: "مكتب الابتكار القانوني",
    officeLogo: null,
    type: "FULL_TIME_JOB",
    typeLabel: "دوام كامل",
    location: "المهندسين، الجيزة",
    governorate: "الجيزة",
    salaryMin: 10000,
    salaryMax: 15000,
    currency: "ج.م",
    postedAt: "منذ أسبوعين",
    isRemote: false,
    featured: false,
    practiceAreas: ["ملكية فكرية", "تجاري"],
    experienceRequired: 2,
    description: "محامي متخصص في قضايا الملكية الفكرية وبراءات الاختراع...",
  },
  {
    id: "8",
    title: "استشاري قانوني - بنوك ومؤسسات مالية",
    officeName: "المجموعة المالية القانونية",
    officeLogo: null,
    type: "CONSULTING",
    typeLabel: "استشارة",
    location: "وسط البلد، القاهرة",
    governorate: "القاهرة",
    salaryMin: 20000,
    salaryMax: 35000,
    currency: "ج.م",
    postedAt: "منذ 3 أيام",
    isRemote: true,
    featured: true,
    practiceAreas: ["بنوك", "مالي", "تنظيمي"],
    experienceRequired: 7,
    description: "استشاري قانوني رفيع المستوى لقطاع البنوك والمؤسسات المالية...",
  },
];

const governorates = [
  "كل المحافظات",
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "طنطا",
  "المنصورة",
  " Zagazig",
  "بني سويف",
  "أسيوط",
];

const opportunityTypes = [
  { value: "all", label: "كل الأنواع" },
  { value: "FULL_TIME_JOB", label: "دوام كامل" },
  { value: "PART_TIME_JOB", label: "بدوام جزئي" },
  { value: "INTERNSHIP", label: "تدريب" },
  { value: "COURT_COVERAGE", label: "تغطية جلسات" },
  { value: "CONSULTING", label: "استشارة" },
  { value: "REMOTE_WORK", label: "عمل عن بُعد" },
];

export default function OpportunitiesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedGovernorate, setSelectedGovernorate] = useState("all");
  const [salaryRange, setSalaryRange] = useState([0, 50000]);
  const [isRemoteOnly, setIsRemoteOnly] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [showFilters, setShowFilters] = useState(false);

  const filteredOpportunities = useMemo(() => {
    return mockOpportunities.filter((opp) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          opp.title.toLowerCase().includes(query) ||
          opp.officeName.toLowerCase().includes(query) ||
          opp.practiceAreas.some((area) => area.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // Type filter
      if (selectedType !== "all" && opp.type !== selectedType) return false;

      // Governorate filter
      if (selectedGovernorate !== "all" && opp.governorate !== selectedGovernorate)
        return false;

      // Remote filter
      if (isRemoteOnly && !opp.isRemote) return false;

      // Salary filter
      if (opp.salaryMax > 0 && opp.salaryMax < salaryRange[0]) return false;
      if (opp.salaryMin > 0 && opp.salaryMin > salaryRange[1]) return false;

      return true;
    });
  }, [searchQuery, selectedType, selectedGovernorate, salaryRange, isRemoteOnly]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="bg-gradient-to-br from-zameel-navy to-zameel-teal text-white py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              تصفح فرص العمل القانونية
            </h1>
            <p className="text-white/80 mb-6">
              اكتشف +{filteredOpportunities.length} فرصة عمل من أفضل مكاتب المحاماة
            </p>

            {/* Search Bar */}
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="ابحث عن وظيفة، تخصص، أو اسم مكتب..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-12 h-14 text-base bg-white text-foreground"
                />
              </div>
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="h-14 px-6 border-white/30 text-white hover:bg-white/10 gap-2">
                    <SlidersHorizontal className="w-5 h-5" />
                    <span className="hidden sm:inline">فلاتر</span>
                    {(selectedType !== "all" || selectedGovernorate !== "all" || isRemoteOnly) && (
                      <Badge className="bg-zameel-gold text-zameel-navy ml-1">
                        {[selectedType !== "all", selectedGovernorate !== "all", isRemoteOnly].filter(Boolean).length}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[350px] overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>فلترة النتائج</SheetTitle>
                  </SheetHeader>
                  
                  <div className="mt-6 space-y-6">
                    {/* Type Filter */}
                    <div className="space-y-3">
                      <label className="text-sm font-medium">نوع الفرصة</label>
                      <Select value={selectedType} onValueChange={setSelectedType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {opportunityTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Location Filter */}
                    <div className="space-y-3">
                      <label className="text-sm font-medium">المحافظة</label>
                      <Select value={selectedGovernorate} onValueChange={setSelectedGovernorate}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {governorates.map((gov) => (
                            <SelectItem key={gov} value={gov === "كل المحافظات" ? "all" : gov}>
                              {gov}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Salary Range */}
                    <div className="space-y-3">
                      <label className="text-sm font-medium">
                        نطاق الراتب: {salaryRange[0].toLocaleString()} - {salaryRange[1].toLocaleString()} ج.م
                      </label>
                      <Slider
                        value={salaryRange}
                        onValueChange={setSalaryRange}
                        max={50000}
                        step={1000}
                        className="mt-4"
                      />
                    </div>

                    {/* Remote Only */}
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <Checkbox
                        id="remote"
                        checked={isRemoteOnly}
                        onCheckedChange={(checked) => setIsRemoteOnly(checked as boolean)}
                      />
                      <label htmlFor="remote" className="text-sm font-medium cursor-pointer">
                        عمل عن بُعد فقط
                      </label>
                    </div>

                    {/* Reset Filters */}
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        setSelectedType("all");
                        setSelectedGovernorate("all");
                        setSalaryRange([0, 50000]);
                        setIsRemoteOnly(false);
                      }}
                    >
                      إعادة تعيين الفلاتر
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Quick Filters */}
            <div className="flex flex-wrap gap-2 mt-4">
              {["كل الفرص", "دوام كامل", "تدريب", "تغطية جلسات", "عن بُعد"].map((filter) => (
                <button
                  key={filter}
                  onClick={() => {
                    if (filter === "كل الفرص") {
                      setSelectedType("all");
                      setIsRemoteOnly(false);
                    } else if (filter === "عن بُعد") {
                      setIsRemoteOnly(!isRemoteOnly);
                    } else {
                      const typeMap: Record<string, string> = {
                        "دوام كامل": "FULL_TIME_JOB",
                        "تدريب": "INTERNSHIP",
                        "تغطية جلسات": "COURT_COVERAGE",
                      };
                      setSelectedType(selectedType === typeMap[filter] ? "all" : typeMap[filter]);
                    }
                  }}
                  className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
                    (filter === "كل الفرص" && selectedType === "all" && !isRemoteOnly) ||
                    (filter !== "كل الفرص" && filter !== "عن بُعد" && selectedType === 
                      {"دوام كامل": "FULL_TIME_JOB", "تدريب": "INTERNSHIP", "تغطية جلسات": "COURT_COVERAGE"}[filter]) ||
                    (filter === "عن بُعد" && isRemoteOnly)
                      ? "bg-white text-zameel-teal font-medium"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-muted-foreground">
              عرض <span className="font-bold text-foreground">{filteredOpportunities.length}</span> فرصة
              {searchQuery && (
                <span> لـ &ldquo;<span className="text-zameel-teal">{searchQuery}</span>&rdquo;</span>
              )}
            </p>
            
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="icon"
                onClick={() => setViewMode("list")}
                className="h-9 w-9"
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="icon"
                onClick={() => setViewMode("grid")}
                className="h-9 w-9"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Opportunities List/Grid */}
          {filteredOpportunities.length > 0 ? (
            <div className={
              viewMode === "grid" 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }>
              {filteredOpportunities.map((opp) => (
                <Card
                  key={opp.id}
                  className={`group hover:shadow-lg transition-all duration-300 border-border/50 hover:border-zameel-teal/30 overflow-hidden ${
                    viewMode === "grid" ? "" : "flex flex-col sm:flex-row"
                  }`}
                >
                  {opp.featured && (
                    <div className="bg-gradient-to-r from-zameel-gold to-zameel-gold/80 text-zameel-navy text-xs font-bold px-4 py-1.5 flex items-center">
                      <Star className="w-3 h-3 ml-1" />
                      فرصة مميزة
                    </div>
                  )}
                  
                  <CardContent className={`p-5 ${viewMode === "grid" ? "" : "flex-1"}`}>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-lg group-hover:text-zameel-teal transition-colors line-clamp-2 mb-1">
                          {opp.title}
                        </h3>
                        <p className="text-sm text-muted-foreground truncate">
                          {opp.officeName}
                        </p>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <Badge
                          variant="secondary"
                          className={`${
                            opp.type === "FULL_TIME_JOB"
                              ? "bg-green-100 text-green-700"
                              : opp.type === "INTERNSHIP"
                              ? "bg-blue-100 text-blue-700"
                              : opp.type === "COURT_COVERAGE"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {opp.typeLabel}
                        </Badge>
                        
                        <button className="text-muted-foreground hover:text-red-500 transition-colors">
                          <Heart className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {opp.description}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground mb-4">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {opp.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        {opp.salaryMin > 0 ? `${opp.salaryMin.toLocaleString()} - ${opp.salaryMax.toLocaleString()} ${opp.currency}` : opp.currency}
                      </span>
                      {opp.isRemote && (
                        <span className="flex items-center gap-1 text-zameel-teal">
                          🏠 عمل عن بُعد
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {opp.postedAt}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {opp.practiceAreas.slice(0, 3).map((area) => (
                        <Badge key={area} variant="outline" className="text-xs">
                          {area}
                        </Badge>
                      ))}
                      {opp.practiceAreas.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{opp.practiceAreas.length - 3}
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t">
                      <span className="text-xs text-muted-foreground">
                        الخبرة المطلوبة: {opp.experienceRequired === 0 ? "لا يشترط" : `${opp.experienceRequired}+ سنوات`}
                      </span>
                      <Link href={`/opportunities/${opp.id}`}>
                        <Button variant="ghost" size="sm" className="text-zameel-teal hover:bg-zameel-teal/10 p-0 h-auto">
                          عرض التفاصيل
                          <ChevronLeft className="w-4 h-4 mr-1" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="text-center py-16">
              <Search className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-zameel-navy mb-2">لا توجد نتائج</h3>
              <p className="text-muted-foreground mb-6">
                جرب تعديل معايير البحث أو الفلاتر لإيجاد فرص أخرى
              </p>
              <Button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedType("all");
                  setSelectedGovernorate("all");
                  setSalaryRange([0, 50000]);
                  setIsRemoteOnly(false);
                }}
                variant="outline"
              >
                مسح جميع الفلاتر
              </Button>
            </div>
          )}

          {/* Pagination */}
          {filteredOpportunities.length > 0 && (
            <div className="flex justify-center mt-10">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled>
                  السابق
                </Button>
                <Button size="sm" className="bg-zameel-teal text-white">1</Button>
                <Button variant="outline" size="sm">2</Button>
                <Button variant="outline" size="sm">3</Button>
                <span className="px-2 text-muted-foreground">...</span>
                <Button variant="outline" size="sm">10</Button>
                <Button variant="outline" size="sm">
                  التالي
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
