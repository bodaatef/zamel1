import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, ArrowLeft, Star, Zap, Building2, Users } from "lucide-react";

const lawyerPlans = [
  {
    name: "المجاني",
    price: "0",
    description: "للمحامين الباحثين عن فرص",
    features: [
      "ملف شخصي كامل",
      "تقدم لـ 10 فرص شهرياً",
      "حفظ 20 فرصة",
      "إشعارات بالفرص الجديدة",
      "دعم أساسي",
    ],
    limitations: [],
    cta: "ابدأ مجاناً",
    popular: false,
  },
  {
    name: "المميز",
    price: "49",
    period: "/شهرياً",
    description: "لمحامي جادّين في البحث عن فرص",
    features: [
      "كل مميزات المجاني",
      "تقدم غير محدود للفرص",
      "ظهور ملفك في نتائج البحث الأولى",
      "شارة 'محامي موثق'",
      "دعم أولوية عبر البريد",
      "تقارير عن أداء طلباتك",
    ],
    limitations: [],
    cta: "ارتقِ للمميز",
    popular: true,
  },
];

const officePlans = [
  {
    name: "المجاني",
    price: "0",
    description: "لتجربة المنصة",
    features: [
      "ملف شركة أساسي",
      "إعلان وظيفة واحد نشط",
      "عرض 10 متقدمين",
      "فلاتر أساسية للبحث",
    ],
    limitations: [
      "لا وصول لقاعدة البيانات",
      "بدون شارة موثوقية",
    ],
    cta: "ابدأ مجاناً",
    popular: false,
  },
  {
    name: "الأساسي",
    price: "149",
    period: "/شهرياً",
    description: "للمكاتب الصغيرة والمتوسطة",
    features: [
      "ملف شركة مميز",
      "3 إعلانات نشطة",
      "عرض 50 متقدم/شهرياً",
      "فلاتر متقدمة للبحث",
      "نظام إدارة المتقدمين (Kanban)",
      "دعم عبر البريد الإلكتروني",
    ],
    limitations: [
      "لا وصول لقاعدة البيانات",
    ],
    cta: "اشترك الآن",
    popular: false,
  },
  {
    name: "الاحترافي",
    price: "299",
    period: "/شهرياً",
    description: "للمكاتب النشطة في التوظيف",
    features: [
      "ملف شركة مميز + شعار",
      "5 إعلانات نشطة",
      "عرض غير محدود للمتقدمين",
      "وصول لقاعدة بيانات المحامين",
      "فلاتر ذكية متقدمة",
      "تحليلات وتقارير مفصلة",
      "دعم أولوية (ساعة استجابة)",
      "شارة 'مكتب موثوق'",
    ],
    limitations: [],
    cta: "اشترك الآن",
    popular: true,
  },
  {
    name: "المؤسسي",
    price: "799",
    period: "/شهرياً",
    description: "للكبرى وشركات المحاماة",
    features: [
      "كل مميزات الاحترافي",
      "إعلانات غير محدودة",
      "ملف شركة مخصص (Branding)",
      "API للتكامل مع أنظمتكم",
      "مدير حساب مخصص",
      "تقارير مخصصة (BI)",
      "تكامل مع نظام ERP",
      "تدريب للفريق",
      "SLA مضمون",
    ],
    limitations: [],
    cta: "تواصل مع المبيعات",
    popular: false,
  },
];

const faqs = [
  {
    q: "هل يمكنني تغيير خططتي في أي وقت؟",
    a: "نعم، يمكنك ترقية أو تخفيض خططتك في أي وقت. الترقيات تطبق فوراً، والتخفيضات تطبق في بداية دورة الفوترة التالية.",
  },
  {
    q: "هل هناك التزام بعقد؟",
    a: "لا، جميع الاشتراكات شهرية بدون التزام طويل الأجل. يمكنك الإلغاء في أي وقت.",
  },
  {
    q: "طرق الدفع المتاحة؟",
    a: "نقبل البطاقات الائتمانية (Visa, Mastercard)، التحويل البنكي، والدفع عبر فودافون كاش.",
  },
  {
    q: "هل توجد خصومات للدفع السنوي؟",
    a: "نعم، تحصل على خصم 20% عند الدفع السنوي مقدماً.",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-zameel-navy to-zameel-teal text-white py-16 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <Zap className="w-16 h-16 mx-auto mb-6 text-zameel-gold" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">خطط وأسعار زميل</h1>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            اختر الخطة المناسبة لك. خطط مرنة تناسب المحامين من جميع المستويات 
            ومكاتب المحاماة من جميع الأحجام.
          </p>
        </div>
      </section>

      {/* Lawyer Plans */}
      <section id="lawyers" className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="secondary" className="mb-4 bg-blue-100 text-blue-700">
              <Users className="w-4 h-4 ml-1" />
              للمحامين
            </Badge>
            <h2 className="text-3xl font-bold text-zameel-navy mb-4">خطط المحامين</h2>
            <p className="text-muted-foreground">
              كل ما تحتاجه لبناء مسارك المهني القانوني
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {lawyerPlans.map((plan) => (
              <Card 
                key={plan.name} 
                className={`relative overflow-hidden ${
                  plan.popular ? 'border-2 border-zameel-teal shadow-xl' : 'border-0 shadow-md'
                }`}
              >
                {plan.popular && (
                  <div className="bg-zameel-teal text-white text-sm font-bold text-center py-2 flex items-center justify-center gap-1">
                    <Star className="w-4 h-4" />
                    الأكثر شعبية
                  </div>
                )}
                <CardHeader className={plan.popular ? 'pt-8' : ''}>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="pt-4">
                    <span className="text-4xl font-bold text-zameel-teal">{plan.price}</span>
                    {plan.price !== "0" && (
                      <>
                        <span className="text-muted-foreground mr-1">ج.م</span>
                        <span className="text-muted-foreground">{plan.period}</span>
                      </>
                    )}
                    {plan.price === "0" && (
                      <span className="text-muted-foreground mr-1">مجاني للأبد</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href="/auth/register?role=lawyer">
                    <Button 
                      className={`w-full ${
                        plan.popular ? 'bg-zameel-teal hover:bg-zameel-teal/90 text-white' : ''
                      }`}
                      variant={!plan.popular ? "outline" : "default"}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <p className="text-center text-muted-foreground mt-6 text-sm">
            💡 للمحامين: التسجيل والملف الشخصي الأساسي مجاني دائماً!
          </p>
        </div>
      </section>

      {/* Office Plans */}
      <section id="plans" className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="secondary" className="mb-4 bg-zameel-navy/10 text-zameel-navy">
              <Building2 className="w-4 h-4 ml-1" />
              للمكاتب
            </Badge>
            <h2 className="text-3xl font-bold text-zameel-navy mb-4">خطط المكاتب</h2>
            <p className="text-muted-foreground">
              حلول متكاملة لإدارة التوظيف القانوني بكفاءة
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {officePlans.map((plan) => (
              <Card 
                key={plan.name} 
                className={`relative overflow-hidden ${
                  plan.popular ? 'border-2 border-zameel-gold shadow-xl scale-105' : 'border-0 shadow-md'
                }`}
              >
                {plan.popular && (
                  <div className="bg-gradient-to-r from-zameel-gold to-yellow-500 text-zameel-navy text-xs font-bold text-center py-2 flex items-center justify-center gap-1">
                    <Star className="w-3 h-3" />
                    يُنصح به
                  </div>
                )}
                <CardHeader className={plan.popular ? 'pt-8' : ''}>
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  <CardDescription className="text-xs">{plan.description}</CardDescription>
                  <div className="pt-2">
                    <span className="text-3xl font-bold text-zameel-teal">{plan.price}</span>
                    {plan.price !== "0" && (
                      <>
                        <span className="text-muted-foreground text-sm mr-1">ج.م</span>
                        <span className="text-muted-foreground text-xs">{plan.period}</span>
                      </>
                    )}
                    {plan.price === "0" && (
                      <span className="text-muted-foreground text-sm">مجاني</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-4">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                        {feature}
                      </li>
                    ))}
                    {plan.limitations.map((limitation) => (
                      <li key={limitation} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <span className="w-4 h-4 shrink-0 mt-0.5 text-center">✕</span>
                        {limitation}
                      </li>
                    ))}
                  </ul>
                  <Link href="/auth/register?type=office">
                    <Button 
                      className={`w-full text-sm ${
                        plan.popular ? 'bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy' : ''
                      }`}
                      variant={!plan.popular ? "outline" : "default"}
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-zameel-navy text-center mb-8">مقارنة الميزات</h2>
            
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px]">
                    <thead>
                      <tr className="bg-muted/50">
                        <th className="text-right p-4 font-bold">الميزة</th>
                        <th className="text-center p-4 font-bold">المجاني</th>
                        <th className="text-center p-4 font-bold bg-zameel-teal/10">الأساسي</th>
                        <th className="text-center p-4 font-bold bg-zameel-gold/10">الاحترافي</th>
                        <th className="text-center p-4 font-bold">المؤسسي</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {[
                        { feature: "إعلانات وظيفة", free: "1", basic: "3", pro: "5", enterprise: "∞" },
                        { feature: "عرض المتقدمين", free: "10/شهر", basic: "50/شهر", pro: "غير محدود", enterprise: "غير محدود" },
                        { feature: "قاعدة بيانات المحامين", free: "✕", basic: "✕", pro: "✓", enterprise: "✓" },
                        { feature: "تحليلات متقدمة", free: "✕", basic: "✕", pro: "✓", enterprise: "✓✓" },
                        { feature: "دعم أولوية", free: "✕", basic: "✕", pro: "✓", enterprise: "✓✓" },
                        { feature: "مدير حساب", free: "✕", basic: "✕", basic: "✕", enterprise: "✓" },
                        { feature: "API للتكامل", free: "✕", basic: "✕", pro: "✕", enterprise: "✓" },
                      ].map((row) => (
                        <tr key={row.feature}>
                          <td className="p-4 text-sm">{row.feature}</td>
                          <td className="p-4 text-center text-sm">{row.free}</td>
                          <td className="p-4 text-center text-sm bg-zameel-teal/5">{row.basic}</td>
                          <td className="p-4 text-center text-sm bg-zameel-gold/5">{row.pro}</td>
                          <td className="p-4 text-center text-sm">{row.enterprise}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-zameel-navy text-center mb-8">أسئلة حول الأسعار</h2>
            
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <Card key={index} className="border-0 shadow-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base font-bold">{faq.q}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground">{faq.a}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-zameel-navy to-zameel-teal text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">جاهز للبدء؟</h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            ابدأ بخطة مجانية وترقَّ عندما تكون مستعداً
          </p>
          <Link href="/auth/register">
            <Button size="lg" className="bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy font-bold px-12 h-14 text-lg">
              سجّل مجاناً الآن
              <ArrowLeft className="w-5 h-5 mr-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
