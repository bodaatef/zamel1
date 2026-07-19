"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  MapPin,
  Briefcase,
  Clock,
  Calendar,
  Users,
  Building2,
  Heart,
  Share2,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  Shield,
  Send,
} from "lucide-react";

// Mock opportunity data
const opportunity = {
  id: "1",
  title: "محامي متدرب - قسم العقود التجارية",
  description: `نبحث عن محامي متدرب شغوف ومتحمس للانضمام لفريق قسم العقود التجارية في مكتبنا. ستكون مسؤولاً عن:

• مراجعة وصياغة العقود التجارية المختلفة
• إعداد المذكرات القانونية والمرافعات
• البحث القانوني وتحليل الأحكام القضائية
• حضور الاجتماعات مع العملاء (بإشراف)
• إعداد التقارير والملخصات القانونية

نوفر بيئة عمل محفزة مع فرصة للتعلم والتطور المهني تحت إشراف محامين ذوي خبرة.`,
  requirements: `المتطلبات الأساسية:
• خريج كلية الحقوق أو طالب في السنة النهائية
• درجة قيد أمام المحاكم الابتدائية على الأقل
• إجادة اللغة العربية (قراءة وكتابة)
• مهارات بحث قانوني جيدة
• القدرة على العمل تحت الضغط

متطلبات إضافية مفضلة:
• خبرة سابقة في مجال العقود التجارية
• إجادة اللغة الإنجليزية
• شهادات تدريبية إضافية`,
  benefits: `المزايا التي نقدمها:
• راتب تنافسي يبدأ من 8,000 ج.م
• تأمين اجتماعي وصحي
• ساعات عمل مرنة (9 صباحاً - 5 مساءً)
• إجازة سنوية 21 يوم
• برامج تدريبية مستمرة
• بيئة عمل احترافية وداعمة
• فرص الترقية والنمو الوظيفي`,
  officeName: "مكتب الأستاذ أحمد محمود للمحاماة",
  officeDescription: "مكتب متخصص في القانون التجاري والأعمال منذ عام 2005. نخدم أكثر من 200 عميل من الشركات والمؤسسات.",
  type: "FULL_TIME_JOB",
  typeLabel: "دوام كامل",
  location: "القاهرة الجديدة، التجمع الخامس",
  governorate: "القاهرة",
  salaryMin: 8000,
  salaryMax: 12000,
  currency: "ج.م",
  salaryType: "شهري",
  isSalaryNegotiable: true,
  postedAt: "منذ يومين",
  applicationDeadline: "2024-02-28",
  startDate: "2024-03-01",
  workingHours: "9 صباحاً - 5 مساءً",
  isRemote: false,
  featured: true,
  practiceAreas: ["قانون تجاري", "عقود", "أعمال"],
  experienceRequired: 0,
  barDegreeRequired: ["MUBAZI", "MUNTAKHAB"],
  viewsCount: 234,
  applicationsCount: 18,
};

const similarOpportunities = [
  {
    id: "2",
    title: "محامي عقود - مكتب الشركاء",
    officeName: "مكتب الشركاء القانونيين",
    type: "FULL_TIME_JOB",
    typeLabel: "دوام كامل",
    location: "مدينة نصر",
    salary: "10,000 - 15,000 ج.م",
  },
  {
    id: "3",
    title: "تدريب قانون تجاري",
    officeName: "المجموعة التجارية القانونية",
    type: "INTERNSHIP",
    typeLabel: "تدريب",
    location: "الدقي",
    salary: "بدل حضور",
  },
];

export default function OpportunityDetailPage() {
  const [isSaved, setIsSaved] = useState(false);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitApplication = async () => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setShowApplicationForm(false);
    alert("تم إرسال طلبك بنجاح! سنتواصل معك قريباً.");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <section className="bg-zameel-sand/50 border-b">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-zameel-teal">الرئيسية</Link>
            <ChevronLeft className="w-4 h-4" />
            <Link href="/opportunities" className="hover:text-zameel-teal">فرص العمل</Link>
            <ChevronLeft className="w-4 h-4" />
            <span className="text-foreground font-medium truncate max-w-xs">
              {opportunity.title}
            </span>
          </nav>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content - Left Side */}
            <div className="lg:col-span-2 space-y-6">
              {/* Header Card */}
              <Card>
                <CardContent className="p-6">
                  {opportunity.featured && (
                    <Badge className="bg-zameel-gold text-zameel-navy mb-4">
                      ⭐ فرصة مميزة
                    </Badge>
                  )}
                  
                  <h1 className="text-2xl md:text-3xl font-bold text-zameel-navy mb-4">
                    {opportunity.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-4 h-4" />
                      {opportunity.officeName}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {opportunity.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {opportunity.postedAt}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-6">
                    <Badge variant="secondary" className="px-3 py-1 bg-green-100 text-green-700">
                      {opportunity.typeLabel}
                    </Badge>
                    {opportunity.practiceAreas.map((area) => (
                      <Badge key={area} variant="outline" className="px-3 py-1">
                        {area}
                      </Badge>
                    ))}
                  </div>

                  <Separator />

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                    <div className="text-center p-3 rounded-lg bg-muted/50">
                      <Briefcase className="w-5 h-5 mx-auto mb-1 text-zameel-teal" />
                      <p className="text-sm font-medium">{opportunity.salaryMin.toLocaleString()} - {opportunity.salaryMax.toLocaleString()} {opportunity.currency}</p>
                      <p className="text-xs text-muted-foreground">{opportunity.salaryType}</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-muted/50">
                      <Calendar className="w-5 h-5 mx-auto mb-1 text-zameel-teal" />
                      <p className="text-sm font-medium">{opportunity.applicationDeadline}</p>
                      <p className="text-xs text-muted-foreground">آخر موعد</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-muted/50">
                      <Users className="w-5 h-5 mx-auto mb-1 text-zameel-teal" />
                      <p className="text-sm font-medium">{opportunity.applicationsCount}</p>
                      <p className="text-xs text-muted-foreground">متقدم</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-muted/50">
                      <Clock className="w-5 h-5 mx-auto mb-1 text-zameel-teal" />
                      <p className="text-sm font-medium">{opportunity.workingHours}</p>
                      <p className="text-xs text-muted-foreground">ساعات العمل</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Description */}
              <Card>
                <CardHeader>
                  <CardTitle>وصف الفرصة</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none whitespace-pre-line text-foreground/80 leading-relaxed">
                    {opportunity.description}
                  </div>
                </CardContent>
              </Card>

              {/* Requirements */}
              <Card>
                <CardHeader>
                  <CardTitle>المتطلبات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="whitespace-pre-line text-foreground/80 leading-relaxed">
                    {opportunity.requirements}
                  </div>
                </CardContent>
              </Card>

              {/* Benefits */}
              <Card>
                <CardHeader>
                  <CardTitle>المزايا</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="whitespace-pre-line text-foreground/80 leading-relaxed">
                    {opportunity.benefits}
                  </div>
                </CardContent>
              </Card>

              {/* Similar Opportunities */}
              <Card>
                <CardHeader>
                  <CardTitle>فرص مشابهة</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {similarOpportunities.map((opp) => (
                      <Link
                        key={opp.id}
                        href={`/opportunities/${opp.id}`}
                        className="block p-4 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/30 transition-colors"
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <h4 className="font-medium hover:text-zameel-teal transition-colors">
                              {opp.title}
                            </h4>
                            <p className="text-sm text-muted-foreground mt-1">{opp.officeName}</p>
                          </div>
                          <div className="text-left shrink-0">
                            <Badge variant="secondary" className="mb-1">{opp.typeLabel}</Badge>
                            <p className="text-sm text-muted-foreground">{opp.salary}</p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Right Side */}
            <div className="space-y-6">
              {/* Office Info Card */}
              <Card className="sticky top-20">
                <CardContent className="p-6">
                  {/* Office Avatar & Name */}
                  <div className="text-center mb-6">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                      أ
                    </div>
                    <h3 className="font-bold text-lg">{opportunity.officeName}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {opportunity.officeDescription}
                    </p>
                  </div>

                  <Separator />

                  {/* Action Buttons */}
                  <div className="space-y-3 mt-6">
                    {!showApplicationForm ? (
                      <>
                        <Button
                          onClick={() => setShowApplicationForm(true)}
                          className="w-full bg-zameel-teal hover:bg-zameel-teal/90 text-white h-12 text-base font-bold"
                        >
                          <Send className="w-5 h-5 ml-2" />
                          تقدم الآن
                        </Button>
                        
                        <div className="flex gap-3">
                          <Button
                            variant="outline"
                            className={`flex-1 ${isSaved ? 'border-red-300 text-red-600' : ''}`}
                            onClick={() => setIsSaved(!isSaved)}
                          >
                            <Heart className={`w-4 h-4 ml-1 ${isSaved ? 'fill-current' : ''}`} />
                            {isSaved ? 'محفوظ' : 'حفظ'}
                          </Button>
                          
                          <Button variant="outline" className="flex-1">
                            <Share2 className="w-4 h-4 ml-1" />
                            مشاركة
                          </Button>
                        </div>
                      </>
                    ) : null}
                  </div>

                  {/* Application Form */}
                  {showApplicationForm && (
                    <div className="mt-6 border rounded-lg p-4 bg-muted/30">
                      <h4 className="font-bold mb-4">أرسل طلبك</h4>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium block mb-2">
                            رسالة تغطية (اختياري)
                          </label>
                          <Textarea
                            placeholder="اكتب رسالة قصيرة توضح لماذا أنت مناسب لهذه الفرصة..."
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                            rows={4}
                          />
                        </div>

                        <div className="flex items-start gap-2 text-sm text-muted-foreground p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <Shield className="w-4 h-4 mt-0.5 shrink-0 text-blue-500" />
                          <span>
                            بيانات التواصل الخاصة بك لن تُكشف إلا بعد موافقة المكتب على طلبك.
                          </span>
                        </div>

                        <div className="flex gap-3">
                          <Button
                            onClick={handleSubmitApplication}
                            disabled={isSubmitting}
                            className="flex-1 bg-zameel-teal hover:bg-zameel-teal/90 text-white"
                          >
                            {isSubmitting ? "جارٍ الإرسال..." : "إرسال الطلب"}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setShowApplicationForm(false)}
                          >
                            إلغاء
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <Separator className="my-6" />

                  {/* Quick Info */}
                  <div className="space-y-4">
                    <h4 className="font-bold text-sm">معلومات سريعة</h4>
                    
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">نوع الوظيفة</span>
                        <span className="font-medium">{opportunity.typeLabel}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">الموقع</span>
                        <span className="font-medium">{opportunity.location}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">الراتب</span>
                        <span className="font-medium">
                          {opportunity.salaryMin.toLocaleString()} - {opportunity.salaryMax.toLocaleString()} {opportunity.currency}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">الخبرة المطلوبة</span>
                        <span className="font-medium">
                          {opportunity.experienceRequired === 0 ? "لا يشترط" : `${opportunity.experienceRequired}+ سنوات`}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">آخر موعد</span>
                        <span className="font-medium text-orange-600">{opportunity.applicationDeadline}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">بداية العمل</span>
                        <span className="font-medium">{opportunity.startDate}</span>
                      </div>
                    </div>
                  </div>

                  <Separator className="my-6" />

                  {/* Safety Notice */}
                  <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-sm text-amber-800 dark:text-amber-200">
                        <p className="font-bold mb-1">تنبيه أمان</p>
                        <ul className="space-y-1 text-xs">
                          <li>• لا ترسل أموالاً لأي سبب</li>
                          <li>• تحقق من هوية المكتب قبل المقابلة</li>
                          <li>• استخدم نظام التواصل الآمن في المنصة</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
