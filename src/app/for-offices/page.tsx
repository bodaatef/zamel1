import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  Users,
  Search,
  Shield,
  TrendingUp,
  CheckCircle2,
  ArrowLeft,
  Star,
  Briefcase,
  BarChart3,
  Filter,
  Eye,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "قاعدة بيانات ضخمة",
    description: "وصول لآلاف المحامين المرشحين من مختلف التخصصات ودرجات القيد",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Filter,
    title: "تصفية متقدمة",
    description: "فلترة ذكية حسب التخصص، الخبرة، الموقع، درجة القيد والمزيد",
    color: "bg-green-100 text-green-600",
  },
  {
    icon: Shield,
    title: "مرشحون موثوقون",
    description: "نظام تحقق يضمن مصداقية الملفات المهنية للمتقدمين",
    color: "bg-purple-100 text-purple-600",
  },
  {
    icon: Eye,
    title: "إدارة المتقدمين",
    description: "لوحة تحكم Kanban لتتبع حالة كل متقدم من التقديم للتعيين",
    color: "bg-amber-100 text-amber-600",
  },
  {
    icon: BarChart3,
    title: "تحليلات وإحصائيات",
    description: "تقارير مفصلة عن أداء إعلاناتك ومصادر المتقدمين",
    color: "bg-red-100 text-red-600",
  },
  {
    icon: Zap,
    title: "نشر سريع",
    description: "أنشئ إعلان وظيفة في دقائق مع معالج خطوة بخطوة",
    color: "bg-teal-100 text-teal-600",
  },
];

const plans = [
  {
    name: "المجاني",
    price: "0",
    features: ["إعلان واحد نشط", "ملف شركة أساسي", "عرض 10 متقدمين"],
    recommended: false,
  },
  {
    name: "الاحترافي",
    price: "299",
    period: "شهرياً",
    features: [
      "5 إعلانات نشطة",
      "ملف شركة مميز",
      "وصول غير محدود للمتقدمين",
      "دعم أولوية",
      "تحليلات متقدمة",
    ],
    recommended: true,
  },
  {
    name: "المؤسسي",
    price: "799",
    period: "شهرياً",
    features: [
      "إعلانات غير محدودة",
      "ملف شركة مخصص",
      "API للتكامل",
      "مدير حساب مخصص",
      "تقارير مخصصة",
      "علامة تجارية",
    ],
    recommended: false,
  },
];

const stats = [
  { value: "350+", label: "مكتب وشركة مسجل" },
  { value: "15,000+", label: "محامي في قاعدة البيانات" },
  { value: "85%", label: "معدل العثور على مرشح" },
  { value: "4.8/5", label: "تقييم الرضا" },
];

export default function ForOfficesPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-zameel-navy to-zameel-teal text-white py-16 md:py-24">
        <div className="absolute inset-0 bg-pattern opacity-10" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-zameel-gold/20 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-6 bg-white/10 text-white border-white/20 px-4 py-1.5">
              <Building2 className="w-4 h-4 ml-2" />
              لمكاتب وشركات المحاماة
            </Badge>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              اعثر على أفضل
              <span className="text-zameel-gold"> الكفاءات القانونية </span>
            </h1>
            
            <p className="text-lg text-white/80 mb-8 leading-relaxed">
              منصة زميل توفر لك الوصول لأكبر قاعدة بيانات من المحامين المؤهلين في مصر.
              انشر فرصك، صفِّ المتقدمين، وتواصل بأمان.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/auth/register?type=office">
                <Button size="lg" className="bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy font-bold px-8 h-14 text-lg">
                  ابدأ مجاناً
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-bold px-8 h-14 text-lg">
                  عرض الخطط والأسعار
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

      {/* Stats */}
      <section className="py-12 border-b bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-zameel-teal">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-zameel-navy mb-4">
              لماذا تختار زميل لمكتبك؟
            </h2>
            <p className="text-muted-foreground">
              أدوات متطورة تساعدك على إدارة عملية التوظيف بكفاءة
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="border-0 shadow-md hover:shadow-lg transition-shadow group">
                <CardContent className="p-6">
                  <div className={`w-14 h-14 rounded-xl ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-7 h-7" />
                  </div>
                  <h3 className="font-bold text-xl text-zameel-navy mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works for Offices */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-zameel-navy mb-4">
                كيف يعمل نظام التوظيف؟
              </h2>
              <p className="text-muted-foreground">
                ثلاث خطوات بسيطة للعثور على موظفك القادم
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  step: "1",
                  icon: Briefcase,
                  title: "انشر فرصة العمل",
                  description: "استخدم معالجنا الذكي لإنشاء إعلان وظيفة جذاب في دقائق",
                },
                {
                  step: "2",
                  icon: Search,
                  title: "راجع المتقدمين",
                  description: "تصفح الطلبات، راجع الملفات، واختر الأنسب لمرحلة المقابلة",
                },
                {
                  step: "3",
                  icon: CheckCircle2,
                  title: "تواصل وأعيين",
                  description: "اطلب كشف بيانات التواصل بعد الموافقة، ثم أتمم التعيين",
                },
              ].map((item) => (
                <Card key={item.step} className="text-center border-0 shadow-md relative overflow-hidden">
                  <CardContent className="p-8">
                    <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-zameel-teal text-white font-bold flex items-center justify-center">
                      {item.step}
                    </div>
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center mx-auto mb-6">
                      <item.icon className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="font-bold text-xl text-zameel-navy mb-3">{item.title}</h3>
                    <p className="text-muted-foreground">{item.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-zameel-navy mb-4">
              خطط تناسب احتياجاتك
            </h2>
            <p className="text-muted-foreground">
              اختر الخطة المناسبة لحجم مكتبك واحتياجاتك التوظيفية
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card 
                key={plan.name} 
                className={`relative overflow-hidden ${
                  plan.recommended ? 'border-2 border-zameel-teal shadow-xl' : 'border-0 shadow-md'
                }`}
              >
                {plan.recommended && (
                  <div className="bg-zameel-teal text-white text-sm font-bold text-center py-2">
                    ⭐ الأكثر شعبية
                  </div>
                )}
                <CardContent className={`p-6 ${!plan.recommended ? 'pt-8' : ''}`}>
                  <h3 className="font-bold text-xl text-zameel-navy text-center mb-2">{plan.name}</h3>
                  
                  <div className="text-center mb-6">
                    <span className="text-4xl font-bold text-zameel-teal">{plan.price}</span>
                    {plan.price !== "0" && (
                      <>
                        <span className="text-muted-foreground mr-1">ج.م</span>
                        <span className="text-muted-foreground text-sm">/{plan.period}</span>
                      </>
                    )}
                  </div>

                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-zameel-teal shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Link href="/auth/register?type=office">
                    <Button 
                      className={`w-full ${
                        plan.recommended 
                          ? 'bg-zameel-teal hover:bg-zameel-teal/90 text-white' 
                          : 'bg-zameel-navy hover:bg-zameel-navy/90 text-white'
                      }`}
                    >
                      {plan.price === "0" ? "ابدأ مجاناً" : "اشترك الآن"}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          <p className="text-center text-muted-foreground mt-6">
            جميع الخطط تشمل دعم فني • إلغاء في أي وقت • بدون رسوم خفية
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-zameel-navy via-zameel-teal to-zameel-navy text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <TrendingUp className="w-16 h-16 mx-auto mb-6 text-zameel-gold" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            انضم لمكاتب المحاماة الرائدة
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            أكثر من 350 مكتب وشركة محاماة يستخدمون زميل للعثور على أفضل الكفاءات
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register?type=office">
              <Button size="lg" className="bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy font-bold px-12 h-14 text-lg">
                سجّل مكتبك الآن - مجاناً
                <ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-bold px-12 h-14 text-lg">
                تواصل مع فريق المبيعات
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
