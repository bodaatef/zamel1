"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Scale,
  Search,
  MapPin,
  Briefcase,
  Users,
  Building2,
  ArrowLeft,
  Star,
  Clock,
  CheckCircle2,
  TrendingUp,
  Shield,
  Zap,
  ChevronLeft,
  Video,
  Calendar as CalendarIcon,
  FileText,
} from "lucide-react";
import { ConsultationSection } from "@/components/consultations/ConsultationSection";
import { LinkedInSearch } from "@/components/linkedin-search/LinkedInSearch";
import { RatingSystem } from "@/components/ratings/RatingSystem";
import { BookingCalendar } from "@/components/calendar/BookingCalendar";
import { FileUpload } from "@/components/upload/FileUpload";

// Mock data for opportunities
const featuredOpportunities = [
  {
    id: "1",
    title: "محامي متدرب - قسم العقود التجارية",
    officeName: "مكتب الأستاذ أحمد محمود للمحاماة",
    type: "FULL_TIME_JOB",
    location: "القاهرة",
    governorate: "القاهرة",
    salary: "8,000 - 12,000 ج.م",
    postedAt: "منذ يومين",
    featured: true,
  },
  {
    id: "2",
    title: "تغطية جلسات - محاكم الجيزة",
    officeName: "شركة المستقبل القانوني",
    type: "COURT_COVERAGE",
    location: "الجيزة",
    governorate: "الجيزة",
    salary: "300 - 500 ج.م/جلسة",
    postedAt: "منذ 3 أيام",
    featured: true,
  },
  {
    id: "3",
    title: "تدريب صيفي لطلاب الحقوق",
    officeName: "المجموعة القانونية المتحدة",
    type: "INTERNSHIP",
    location: "الإسكندرية",
    governorate: "الإسكندرية",
    salary: "بدل حضور",
    postedAt: "منذ أسبوع",
    featured: false,
  },
];

const stats = [
  { label: "محامي مسجل", value: "2,500+", icon: Users },
  { label: "مكتب محاماة", value: "350+", icon: Building2 },
  { label: "فرصة عمل نشطة", value: "180+", icon: Briefcase },
  { label: "توظيف شهري", value: "85+", icon: TrendingUp },
];

const howItWorksSteps = [
  {
    step: "1",
    title: "أنشئ حسابك",
    description: "سجّل مجاناً كمحامي أو مكتب محاماء وأكمل ملفك الشخصي",
    icon: Users,
  },
  {
    step: "2",
    title: "اعرض أو ابحث عن فرص",
    description: "اكتشف أفضل الفرص أو انشر وظائفك للوصول لأفضل الكفاءات",
    icon: Search,
  },
  {
    step: "3",
    title: "تواصل بآمان",
    description: "نظام حماية البيانات يضمن خصوصية تواصلك حتى الموافقة",
    icon: Shield,
  },
  {
    step: "4",
    title: "ابدأ رحلتك المهنية",
    description: "انضم للفريق المناسب وابنِ مستقبلك القانوني",
    icon: CheckCircle2,
  },
];

const testimonials = [
  {
    name: "محمد عبد الرحمن",
    role: "محامٍ بالاستئناف العليا",
    content: "منصة زميل غيّرت حياتي المهنية. وجدت فرصة مثالية في مكتب مرموق خلال أسبوع فقط!",
    avatar: "م",
  },
  {
    name: "سارة حسني",
    role: "مديرة التوظيف - مجموعة النخبة القانونية",
    content: "نظام البحث والتصفية في زميل ساعدنا نجد كفاءات استثنائية بسهولة وسرعة.",
    avatar: "س",
  },
  {
    name: "أحمد إبراهيم",
    role: "طالب حقوق - السنة الرابعة",
    content: "حصلت على تدريب صيفي من خلال زميل وكانت تجربة رائعة لتعلم المهارات العملية.",
    avatar: "أ",
  },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-zameel-navy via-zameel-navy to-zameel-teal text-white">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-zameel-gold/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-zameel-teal/30 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <Badge 
              variant="secondary" 
              className="mb-6 bg-white/10 text-white border-white/20 hover:bg-white/20 px-4 py-1.5"
            >
              <Zap className="w-4 h-4 ml-2" />
              أول منصة عربية متخصصة في سوق العمل القانوني
            </Badge>

            {/* Main Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              بوابتك لعالم
              <span className="text-zameel-gold"> الفرص القانونية </span>
              <br />
              في مصر والوطن العربي
            </h1>

            {/* Subheading */}
            <p className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
              منصة زميل تربط المحامين وطلاب وخريجي الحقوق بأفضل مكاتب وشركات المحاماة. 
              ابحث عن فرص عمل، تدريب، وتغطية جلسات بأمان وسهولة.
            </p>

            {/* Quick Search */}
            <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-2xl max-w-3xl mx-auto">
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="flex-1 relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="ابحث عن فرصة، تخصص، أو مكتب..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pr-10 h-12 text-base"
                    />
                  </div>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-full md:w-[180px] h-12">
                      <SelectValue placeholder="نوع الفرصة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">كل الفرص</SelectItem>
                      <SelectItem value="full_time">وظيفة دائمة</SelectItem>
                      <SelectItem value="part_time">وظيفة جزئية</SelectItem>
                      <SelectItem value="internship">تدريب</SelectItem>
                      <SelectItem value="court_coverage">تغطية جلسات</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                    <SelectTrigger className="w-full md:w-[160px] h-12">
                      <SelectValue placeholder="الموقع" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">كل المحافظات</SelectItem>
                      <SelectItem value="cairo">القاهرة</SelectItem>
                      <SelectItem value="giza">الجيزة</SelectItem>
                      <SelectItem value="alexandria">الإسكندرية</SelectItem>
                      <SelectItem value="tanta">طنطا</SelectItem>
                    </SelectContent>
                  </Select>
                  <Link href="/opportunities">
                    <Button className="h-12 px-8 bg-zameel-teal hover:bg-zameel-teal/90 text-white font-bold text-base w-full md:w-auto">
                      بحث
                      <ArrowLeft className="w-5 h-5 mr-2" />
                    </Button>
                  </Link>
                </div>
                
                {/* Popular Searches */}
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
                  <span className="text-sm text-muted-foreground">بحث شائع:</span>
                  {["محامي تجاري", "تدريب صيفي", "تغطية جلسات", "قسم التحكيم"].map((term) => (
                    <button
                      key={term}
                      onClick={() => setSearchQuery(term)}
                      className="text-sm text-zameel-teal hover:text-zameel-teal/80 hover:underline transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
              <Link href="/auth/register?role=lawyer">
                <Button size="lg" className="bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy font-bold px-8 h-14 text-lg">
                  <Users className="w-5 h-5 ml-2" />
                  أنا محامٍ - سجّل الآن
                </Button>
              </Link>
              <Link href="/auth/register?type=office">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-bold px-8 h-14 text-lg">
                  <Building2 className="w-5 h-5 ml-2" />
                  أنا مكتب - انشر فرصة
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="currentColor" className="text-background"/>
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-background border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-zameel-teal/10 mb-3">
                  <stat.icon className="w-7 h-7 text-zameel-teal" />
                </div>
                <div className="text-2xl md:text-3xl font-bold text-zameel-navy">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Opportunities */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-zameel-navy">
                فرص مميزة
              </h2>
              <p className="text-muted-foreground mt-1">
                آخر الفرص المضافة من المكاتب الموثوقة
              </p>
            </div>
            <Link href="/opportunities">
              <Button variant="ghost" className="text-zameel-teal hover:text-zameel-teal/80">
                عرض كل الفرص
                <ChevronLeft className="w-4 h-4 mr-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredOpportunities.map((opp) => (
              <Card key={opp.id} className="group hover:shadow-lg transition-all duration-300 border-border/50 hover:border-zameel-teal/30 overflow-hidden">
                {opp.featured && (
                  <div className="bg-gradient-to-r from-zameel-gold to-zameel-gold/80 text-zameel-navy text-xs font-bold px-4 py-1.5 flex items-center">
                    <Star className="w-3 h-3 ml-1" />
                    فرصة مميزة
                  </div>
                )}
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg font-bold group-hover:text-zameel-teal transition-colors line-clamp-2">
                      {opp.title}
                    </CardTitle>
                    <Badge 
                      variant="secondary" 
                      className={`${
                        opp.type === "FULL_TIME_JOB" ? "bg-green-100 text-green-700" :
                        opp.type === "INTERNSHIP" ? "bg-blue-100 text-blue-700" :
                        "bg-purple-100 text-purple-700"
                      } shrink-0`}
                    >
                      {opp.type === "FULL_TIME_JOB" ? "دوام كامل" :
                       opp.type === "INTERNSHIP" ? "تدريب" :
                       opp.type === "COURT_COVERAGE" ? "تغطية جلسات" : "أخرى"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground font-medium">
                    {opp.officeName}
                  </p>
                  
                  <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {opp.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      {opp.salary}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {opp.postedAt}
                    </span>
                    <Button variant="ghost" size="sm" className="text-zameel-teal hover:bg-zameel-teal/10 p-0 h-auto">
                      عرض التفاصيل
                      <ChevronLeft className="w-4 h-4 mr-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-zameel-navy mb-4">
              كيف يعمل زميل؟
            </h2>
            <p className="text-muted-foreground">
              أربع خطوات بسيطة للوصول إلى فرصتك المهنية المثالية
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorksSteps.map((step, index) => (
              <div key={step.step} className="relative">
                {index < howItWorksSteps.length - 1 && (
                  <div className="hidden lg:block absolute top-10 left-0 w-full h-0.5 bg-zameel-teal/20 -z-10" />
                )}
                <Card className="h-full border-0 shadow-md hover:shadow-lg transition-shadow bg-white">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-teal/70 text-white text-xl font-bold flex items-center justify-center mx-auto mb-4 shadow-lg">
                      {step.step}
                    </div>
                    <h3 className="font-bold text-lg text-zameel-navy mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Legal Consultations Section */}
      <ConsultationSection />

      {/* LinkedIn Lawyer Search */}
      <LinkedInSearch />

      {/* Rating & Reviews Section */}
      <section className="py-16 bg-background" id="reviews">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <Badge variant="secondary" className="mb-4 bg-amber-50 text-amber-700 border-amber-200">
              <Star className="w-4 h-4 ml-1" />
              تقييمات حقيقية من مستخدمين حقيقيين
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-zameel-navy mb-4">
              ماذا يقول عملاؤنا عن زميل؟
            </h2>
            <p className="text-muted-foreground text-lg">
              اقرأ تجارب المستخدمين الحقيقية مع محامينا المتخصصين
            </p>
          </div>
          
          <RatingSystem 
            lawyerId="lawyer-1"
            lawyerName="أحمد محمود عبد العليم"
            averageRating={4.9}
            totalReviews={127}
          />
        </div>
      </section>

      {/* Booking Calendar Section */}
      <section className="py-16 bg-zameel-sand/30" id="calendar">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <Badge variant="secondary" className="mb-4 bg-blue-50 text-blue-700 border-blue-200">
              <CalendarIcon className="w-4 h-4 ml-1" />
              احجز موعدك بسهولة
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-zameel-navy mb-4">
              التقويم والحجز
            </h2>
            <p className="text-muted-foreground text-lg">
              اختر الوقت المناسب لك واحجز استشارتك مباشرة مع المحامي المختار
            </p>
          </div>
          
          <BookingCalendar lawyerId="lawyer-1" lawyerName="أحمد محمود عبد العليم" />
        </div>
      </section>

      {/* Document Upload Demo Section */}
      <section className="py-16 bg-background" id="upload">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <Badge variant="secondary" className="mb-4 bg-purple-50 text-purple-700 border-purple-200">
                <FileText className="w-4 h-4 ml-1" />
                رفع المستندات بأمان
              </Badge>
              <h2 className="text-3xl font-bold text-zameel-navy mb-4">
                شارك مستنداتك بسهولة
              </h2>
              <p className="text-muted-foreground">
                رفع العقود والمستندات المتعلقة بقضيتك لمساعدة المحامي على فهمها
              </p>
            </div>
            
            <Card className="p-6">
              <FileUpload context="consultation" showPreview={true} />
            </Card>
          </div>
        </div>
      </section>

      {/* For Lawyers & Offices CTA */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* For Lawyers */}
            <Card className="overflow-hidden border-0 shadow-lg">
              <div className="bg-gradient-to-br from-zameel-teal to-zameel-teal/80 p-6 text-white">
                <Users className="w-10 h-10 mb-3" />
                <h3 className="text-2xl font-bold mb-2">للمحامين وطلاب الحقوق</h3>
                <p className="text-white/80">ابحث عن فرصتك المهنية المثالية</p>
              </div>
              <CardContent className="p-6 space-y-4">
                <ul className="space-y-3">
                  {[
                    "تصفح مئات الفرص اليومية",
                    "أنشئ ملفاً احترافياً يعرض مهاراتك",
                    "تقدم بآمان مع حماية بياناتك",
                    "تابع حالة طلباتك بشكل مباشر",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-zameel-teal shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/for-lawyers" className="block">
                  <Button className="w-full bg-zameel-teal hover:bg-zameel-teal/90 text-white mt-2">
                    اعرف المزيد
                    <ArrowLeft className="w-4 h-4 mr-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* For Offices */}
            <Card className="overflow-hidden border-0 shadow-lg">
              <div className="bg-gradient-to-br from-zameel-navy to-zameel-navy/80 p-6 text-white">
                <Building2 className="w-10 h-10 mb-3" />
                <h3 className="text-2xl font-bold mb-2">لمكاتب وشركات المحاماة</h3>
                <p className="text-white/80">اعثر على أفضل الكفاءات القانونية</p>
              </div>
              <CardContent className="p-6 space-y-4">
                <ul className="space-y-3">
                  {[
                    "انشر فرصك وصولاً لآلاف المحامين",
                    "نظام تصفية وتقييم المرشحين",
                    "كشف بيانات التواصل بالموافقة فقط",
                    "لوحة تحكم متقدمة لإدارة الفريق",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-zameel-navy shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/for-offices" className="block">
                  <Button className="w-full bg-zameel-navy hover:bg-zameel-navy/90 text-white mt-2">
                    اعرف المزيد
                    <ArrowLeft className="w-4 h-4 mr-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-zameel-navy mb-4">
              ماذا يقولون عن زميل؟
            </h2>
            <p className="text-muted-foreground">
              آراء حقيقية من مستخدمي المنصة
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="border-0 shadow-md bg-white">
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-zameel-gold text-zameel-gold" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6 leading-relaxed italic">
                    &ldquo;{testimonial.content}&rdquo;
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white font-bold text-lg">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <div className="font-bold text-zameel-navy">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-gradient-to-br from-zameel-navy via-zameel-navy to-zameel-teal text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            ابدأ رحلتك المهنية اليوم
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            انضم لآلاف المحامين والمكاتب الذين يثقون في منصة زميل لبناء مستقبلهم القانوني
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy font-bold px-10 h-14 text-lg">
                سجّل مجاناً الآن
                <ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-bold px-10 h-14 text-lg">
                تواصل معنا
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
