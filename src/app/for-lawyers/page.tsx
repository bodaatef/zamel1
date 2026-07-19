import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Search,
  Shield,
  TrendingUp,
  CheckCircle2,
  ArrowLeft,
  Star,
  Briefcase,
  Award,
  FileCheck,
  Bell,
} from "lucide-react";

const features = [
  {
    icon: Search,
    title: "تصفح مئات الفرص",
    description: "اكتشف فرص عمل وتدريب من أفضل مكاتب المحاماة في مصر والوطن العربي",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Briefcase,
    title: "ملف احترافي",
    description: "أنشئ ملفاً قانونياً متكامل يعرض مهاراتك وخبراتك ودرجة قيدك",
    color: "bg-green-100 text-green-600",
  },
  {
    icon: Shield,
    title: "خصوصية تامة",
    description: "بياناتك محمية ولا تُكشف إلا بموافتك الشخصية بعد مراجعة الطلب",
    color: "bg-purple-100 text-purple-600",
  },
  {
    icon: FileCheck,
    title: "تحقق من الهوية",
    description: "نظام تحقق رسمي يضمن مصداقيتك ويزيد فرصك في الحصول على الوظائف",
    color: "bg-amber-100 text-amber-600",
  },
  {
    icon: Bell,
    title: "إشعارات فورية",
    description: "احصل على تنبيهات فورية عند نشر فرص جديدة تطابق معاييرك",
    color: "bg-red-100 text-red-600",
  },
  {
    icon: TrendingUp,
    title: "تتبع التقدم",
    description: "تابع حالة طلباتك خطوة بخطوة من التقديم حتى التعيين",
    color: "bg-teal-100 text-teal-600",
  },
];

const steps = [
  {
    step: "1",
    title: "سجّل حسابك مجاناً",
    description: "أنشئ حسابك في دقائق باستخدام بريدك الإلكتروني أو رقم هاتفك",
  },
  {
    step: "2",
    title: "أكمل ملفك الشخصي",
    description: "أضف معلوماتك المهنية، درجة القيد، التخصصات، والمهارات",
  },
  {
    step: "3",
    title: "تحقق من هويتك",
    description: "ارفع صورة كارنيه النقابة لزيادة مصداقيتك وفرصك",
  },
  {
    step: "4",
    title: "ابدأ البحث والتقدم",
    description: "تصفح الفرص، احفظ المفضلة، وتقدم للمناسب منها",
  },
];

const stats = [
  { value: "15,000+", label: "محامي ومحامية مسجل" },
  { value: "500+", label: "فرصة عمل شهرياً" },
  { value: "350+", label: "مكتب وشركة محاماة" },
  { value: "92%", label: "نسبة الرضا" },
];

export default function ForLawyersPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-zameel-teal to-zameel-navy text-white py-16 md:py-24">
        <div className="absolute inset-0 bg-pattern opacity-10" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-zameel-gold/20 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-6 bg-white/10 text-white border-white/20 px-4 py-1.5">
              <Users className="w-4 h-4 ml-2" />
              للمحامين وطلاب الحقوق
            </Badge>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              ابنِ مستقبلك المهني مع
              <span className="text-zameel-gold"> زميل </span>
            </h1>
            
            <p className="text-lg text-white/80 mb-8 leading-relaxed">
              منصة زميل هي بوابتك لأفضل الفرص القانونية في مصر. سواء كنت محاماً مرخصاً، 
              متدرباً، أو طالب حقوق، ستجد هنا فرصتك المناسبة.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/auth/register?role=lawyer">
                <Button size="lg" className="bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy font-bold px-8 h-14 text-lg">
                  سجّل مجاناً الآن
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
              <Link href="/opportunities">
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-bold px-8 h-14 text-lg">
                  تصفح الفرص المتاحة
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
              لماذا زميل للمحامين؟
            </h2>
            <p className="text-muted-foreground">
              مميزات حصرية تساعدك في بناء مسارك المهني القانوني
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

      {/* How to Start */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-zameel-navy mb-4">
                ابدأ في 4 خطوات بسيطة
              </h2>
              <p className="text-muted-foreground">
                انضم لآلاف المحامين الذين يثقون في زميل
              </p>
            </div>

            <div className="space-y-6">
              {steps.map((step, index) => (
                <div key={step.step} className="flex gap-6 items-start">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy text-white flex items-center justify-center font-bold text-lg shrink-0 shadow-lg">
                    {step.step}
                  </div>
                  <div className="flex-1 pb-6 border-b last:border-0 border-border/50">
                    <h3 className="font-bold text-lg text-zameel-navy mb-1">{step.title}</h3>
                    <p className="text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link href="/auth/register?role=lawyer">
                <Button size="lg" className="bg-zameel-teal hover:bg-zameel-teal/90 text-white font-bold px-10 h-14 text-lg">
                  ابدأ الآن - مجاناً
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Who Can Join */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-zameel-navy mb-4">
              من يمكنه الانضمام؟
            </h2>
            <p className="text-muted-foreground">
              منصة زميل مفتوحة لجميع العاملين في المجال القانوني
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { title: "طلاب الحقوق", desc: "من السنة الثانية فما فوق", icon: "🎓" },
              { title: "خريجو الحقوق", desc: "في انتظار القيد", icon: "📜" },
              { title: "المتدربون", desc: "محامون تحت التدريب", icon: "📋" },
              { title: "المحامون المرخصون", desc: "جميع درجات القيد", icon: "⚖️" },
            ].map((category) => (
              <Card key={category.title} className="text-center border-0 shadow-md hover:border-zameel-teal/30 transition-colors">
                <CardContent className="p-6">
                  <div className="text-4xl mb-3">{category.icon}</div>
                  <h3 className="font-bold text-zameel-navy mb-1">{category.title}</h3>
                  <p className="text-sm text-muted-foreground">{category.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-zameel-navy mb-4">
              قصص نجاح من مستخدمينا
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: "محمد السعيد",
                role: "محامٍ بالاستئناف - القاهرة",
                content: "وجدت وظيفتي الحالية خلال أسبوع واحد فقط من التسجيل في زميل. المنصة سهلة الاستخدام والفرص حقيقية.",
                avatar: "م",
              },
              {
                name: "نور أحمد",
                role: "طالبة حقوق - السنة الرابعة",
                content: "حصلت على تدريب صيفي رائع في مكتب كبير شكراً لزميل. التجربة ساعدتني كثيراً في فهم السوق.",
                avatar: "ن",
              },
              {
                name: "خالد إبراهيم",
                role: "محامي بالابتدائية - الإسكندرية",
                content: "نظام حماية البيانات في زميل أعطاني الثقة للتقدم دون قلق. تم التواصل معي من مكاتب موثوقة فقط.",
                avatar: "خ",
              },
            ].map((testimonial) => (
              <Card key={testimonial.name} className="bg-white border-0 shadow-md">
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

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-zameel-navy via-zameel-navy to-zameel-teal text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <Award className="w-16 h-16 mx-auto mb-6 text-zameel-gold" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            لا تدع الفرصة تفوتك!
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            انضم الآن لآلاف المحامين الذين بنوا مساراتهم المهنية مع زميل
          </p>
          <Link href="/auth/register?role=lawyer">
            <Button size="lg" className="bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy font-bold px-12 h-14 text-lg">
              سجّل مجاناً كمحامٍ
              <ArrowLeft className="w-5 h-5 mr-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
