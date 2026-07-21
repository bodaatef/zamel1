import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Building2,
  Search,
  Shield,
  CheckCircle2,
  ArrowLeft,
  Scale,
  FileCheck,
  MessageSquare,
  Handshake,
  Lock,
  Bell,
  Star,
} from "lucide-react";

const howItWorksForLawyers = [
  {
    icon: Users,
    title: "أنشئ حسابك",
    description: "سجّل مجاناً باستخدام بريدك الإلكتروني أو رقم هاتفك",
  },
  {
    icon: FileCheck,
    title: "أكمل ملفك الشخصي",
    description: "أضف معلوماتك المهنية، درجة القيد، التخصصات والمهارات",
  },
  {
    icon: Shield,
    title: "تحقق من هويتك",
    description: "ارفع صورة كارنيه النقابة لزيادة مصداقيتك",
  },
  {
    icon: Search,
    title: "ابحث عن الفرص",
    description: "تصفح الفرص حسب التخصص، الموقع، أو نوع الوظيفة",
  },
  {
    icon: MessageSquare,
    title: "تقدم للفرص المناسبة",
    description: "أرسل طلبك مع رسالة تغطية مخصصة",
  },
  {
    icon: Bell,
    title: "تابع حالة طلبك",
    description: "احصل على إشعارات فورية عند أي تحديث على طلبك",
  },
];

const howItWorksForOffices = [
  {
    icon: Building2,
    title: "سجّل مكتبك",
    description: "أنشئ حساب مكتب وأكمل ملف الشركة",
  },
  {
    icon: FileCheck,
    title: "تحقق من مكتبك",
    description: "ارفع المستندات الرسمية للتحقق",
  },
  {
    icon: Search,
    title: "انشر فرصة عمل",
    description: "استخدم المعالج السهل لإنشاء إعلان وظيفة",
  },
  {
    icon: Users,
    title: "راجع المتقدمين",
    description: "تصفح الطلبات وفلترها حسب معاييرك",
  },
  {
    icon: Lock,
    title: "اطلب كشف البيانات",
    description: "اطلب بيانات تواصل المرشحين المختارين",
  },
  {
    icon: Handshake,
    title: "تواصل وأعيين",
    description: "أجرِ المقابلات وأتمم عملية التعيين",
  },
];

const safetyFeatures = [
  {
    icon: Lock,
    title: "حماية البيانات الشخصية",
    description: "بيانات التواصل لا تُكشف إلا بعد موافقة صريحة من الطرفين",
  },
  {
    icon: Shield,
    title: "نظام تحقق متعدد الطبقات",
    description: "تحقق من الهوية والوثائق المهنية لجميع المستخدمين",
  },
  {
    icon: FileCheck,
    title: "مراجعة المحتوى",
    description: "جميع الإعلانات تخضع لمراجعة قبل النشر لضمان الجودة",
  },
  {
    icon: Bell,
    title: "إبلاغ ومتابعة",
    description: "نظام بلاغات فعال للإبلاغ عن أي محتوى أو سلوك مشبوه",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-zameel-navy to-zameel-teal text-white py-16 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <Scale className="w-16 h-16 mx-auto mb-6 text-zameel-gold" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">كيف يعمل زميل؟</h1>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            دليل شامل لكيفية استخدام منصة زميل سواء كنت محامياً تبحث عن فرصة 
            أو مكتباً تبحث عن كفاءات
          </p>
        </div>
      </section>

      {/* For Lawyers Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4 bg-blue-100 text-blue-700">
                <Users className="w-4 h-4 ml-1" />
                للمحامين
              </Badge>
              <h2 className="text-3xl font-bold text-zameel-navy mb-4">
                خطوات الانضمام للمحامين
              </h2>
              <p className="text-muted-foreground">
                ست خطوات بسيطة تبدأ رحلتك المهنية في زميل
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {howItWorksForLawyers.map((step, index) => (
                <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-all group">
                  <CardContent className="p-6 relative">
                    <div className="absolute top-4 left-4 w-8 h-8 rounded-full bg-zameel-teal/10 text-zameel-teal font-bold flex items-center justify-center text-sm">
                      {index + 1}
                    </div>
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-zameel-teal to-zameel-teal/70 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ml-10">
                      <step.icon className="w-7 h-7" />
                    </div>
                    <h3 className="font-bold text-lg text-zameel-navy mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link href="/auth/register?role=lawyer">
                <Button size="lg" className="bg-zameel-teal hover:bg-zameel-teal/90 text-white font-bold px-8">
                  سجّل الآن كمحامٍ
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* For Offices Section */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4 bg-zameel-navy/10 text-zameel-navy">
                <Building2 className="w-4 h-4 ml-1" />
                للمكاتب
              </Badge>
              <h2 className="text-3xl font-bold text-zameel-navy mb-4">
                خطوات التوظيف للمكاتب
              </h2>
              <p className="text-muted-foreground">
                ست خطوات للعثور على موظفك القادم
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {howItWorksForOffices.map((step, index) => (
                <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-all group bg-white">
                  <CardContent className="p-6 relative">
                    <div className="absolute top-4 left-4 w-8 h-8 rounded-full bg-zameel-navy/10 text-zameel-navy font-bold flex items-center justify-center text-sm">
                      {index + 1}
                    </div>
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-zameel-navy to-zameel-navy/70 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ml-10">
                      <step.icon className="w-7 h-7" />
                    </div>
                    <h3 className="font-bold text-lg text-zameel-navy mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link href="/auth/register?type=office">
                <Button size="lg" className="bg-zameel-navy hover:bg-zameel-navy/90 text-white font-bold px-8">
                  سجّل مكتبك الآن
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Safety & Privacy */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Shield className="w-12 h-12 mx-auto mb-4 text-zameel-gold" />
              <h2 className="text-3xl font-bold text-zameel-navy mb-4">
                أمان وخصوصية
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                نولي أهمية قصوى لحماية بيانات مستخدمينا وضمان تجربة آمنة للجميع
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {safetyFeatures.map((feature, index) => (
                <Card key={index} className="border border-green-200 bg-green-50/50 dark:bg-green-900/10">
                  <CardContent className="p-6 flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-zameel-navy mb-1">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-zameel-navy mb-4">
                أسئلة شائعة
              </h2>
            </div>

            <div className="space-y-4">
              {[
                {
                  q: "هل التسجيل في زميل مجاني؟",
                  a: "نعم، التسجيل للمحامين مجاني تماماً. يمكنك إنشاء ملفك الشخصي والتقدم للفرص بدون أي رسوم.",
                },
                {
                  q: "كيف يتم حماية بياناتي الشخصية؟",
                  a: "بيانات التواصل (الهاتف، البريد الإلكتروني) لا تظهر للمكاتب إلا بعد موافقتك الصريحة على كشفها عند قبول طلب التواصل.",
                },
                {
                  q: "ما هي درجات القيد المقبولة؟",
                  a: "نقبل جميع درجات القيد المصرية من منتخب (أمام المحاكم الجزئية) إلى ناظر (أمام محاكم الاستئناف العليا).",
                },
                {
                  q: "كم يستغرق مراجعة طلب التوظيف؟",
                  a: "عادة ما تتم المراجعة خلال 24-48 ساعة. المكاتب المشتركة في الخطط المدفوعة تحصل على مراجعة أسرع.",
                },
              ].map((faq, index) => (
                <Card key={index} className="border-0 shadow-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-bold text-right flex items-start gap-3">
                      <Star className="w-5 h-5 text-zameel-gold shrink-0 mt-0.5" />
                      {faq.q}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-muted-foreground text-sm pr-8">{faq.a}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center mt-8">
              <Link href="/faq">
                <Button variant="outline">
                  عرض كل الأسئلة الشائعة
                  <ArrowLeft className="w-4 h-4 mr-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-zameel-navy via-zameel-teal to-zameel-navy text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <Handshake className="w-16 h-16 mx-auto mb-6 text-zameel-gold" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            جاهز للبدء؟
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            انضم لمجتمع زميل اليوم وابدأ رحلتك المهنية
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register?role=lawyer">
              <Button size="lg" className="bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy font-bold px-8 h-14">
                أنا محامٍ - سجّل الآن
              </Button>
            </Link>
            <Link href="/auth/register?type=office">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-bold px-8 h-14">
                أنا مكتب - سجّل الآن
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
