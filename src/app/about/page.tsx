import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Scale,
  Target,
  Eye,
  Heart,
  Users,
  Building2,
  ArrowLeft,
  Linkedin,
  Twitter,
} from "lucide-react";

const team = [
  {
    name: "أحمد حسن",
    role: "المؤسس والرئيس التنفيذي",
    bio: "محامٍ بخبرة 15 عاماً في مجال القانون التجاري. شغوف بتطوير التقنية القانونية.",
    avatar: "أ",
  },
  {
    name: "سارة محمود",
    role: "مديرة المنتج",
    bio: "خبيرة في تصميم المنتجات الرقمية مع تركيز على تجربة المستخدم في المجال القانوني.",
    avatar: "س",
  },
  {
    name: "محمد علي",
    role: "CTO",
    bio: "مهندس برمجيات بخبرة 10 سنوات في بناء المنصات SaaS والتقنيات المتقدمة.",
    avatar: "م",
  },
  {
    name: "نور أحمد",
    role: "مديرة العمليات",
    bio: "متخصصة في إدارة العمليات وعلاقات العملاء في الشركات الناشئة.",
    avatar: "ن",
  },
];

const values = [
  {
    icon: Scale,
    title: "العدالة والمساواة",
    description: "نؤمن بأن كل محامي يستحق فرصاً متكافئة بغض النظر عن خلفيته أو اتصالاته.",
  },
  {
    icon: Target,
    title: "التميز المهني",
    description: "نسعى لرفع مستوى المهنة القانونية من خلال ربط الكفاءات بالفرص الحقيقية.",
  },
  {
    icon: Eye,
    title: "الشفافية",
    description: "نلتزم بالوضوح في جميع تعاملاتنا مع المستخدمين والمكاتب.",
  },
  {
    icon: Heart,
    title: "خدمة المجتمع",
    description: "نساهم في تطوير المجتمع القانوني العربي وتسهيل الوصول للفرص.",
  },
];

const milestones = [
  { year: "2023", event: "تأسيس فكرة زميل" },
  { year: "Q1 2024", event: "إطلاق النسخة التجريبية المغلقة" },
  { year: "Q2 2024", event: "وصول 1000 محامي مسجل" },
  { year: "Q3 2024", event: "إطلاق النسخة العامة" },
  { year: "Q4 2024", event: "التوسع لدول عربية أخرى" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-zameel-navy to-zameel-teal text-white py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Scale className="w-16 h-16 mx-auto mb-6 text-zameel-gold" />
            <h1 className="text-4xl md:text-5xl font-bold mb-6">عن زميل</h1>
            <p className="text-lg text-white/80 leading-relaxed">
              نحن فريق شغوف بالقانون والتقنية، نعمل لبناء أول سوق عربي متخصص 
              يربط المحامين بفرص العمل، ويحل مشكلة عدم الشفافية في سوق العمل القانوني.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card className="border-0 shadow-lg bg-zameel-teal text-white">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold mb-4">رسالتنا</h2>
                <p className="leading-relaxed text-white/90">
                  تمكين المحامين وطلاب الحقوق في الوطن العربي من خلال توفير منصة 
                  موثوقة وشفافة للوصول إلى أفضل فرص العمل القانونية، ومساعدة المكاتب 
                  على إيجاد الكفاءات التي تحتاجها بكفاءة وسهولة.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg bg-zameel-navy text-white">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold mb-4">رؤيتنا</h2>
                <p className="leading-relaxed text-white/90">
                  أن نصبح المنصة الرائدة والعيار الذهبي لسوق العمل القانوني في 
                  الوطن العربي، حيث يجد كل محامي الفرصة المناسبة، ويجد كل مكتب 
                  الكفاءة التي يحتاجها.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-zameel-navy mb-4">قيمنا</h2>
            <p className="text-muted-foreground">
              المبادئ التي توجه عملنا يومياً
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {values.map((value) => (
              <Card key={value.title} className="border-0 shadow-md bg-white text-center">
                <CardContent className="p-6">
                  <div className="w-14 h-14 rounded-full bg-zameel-teal/10 flex items-center justify-center mx-auto mb-4">
                    <value.icon className="w-7 h-7 text-zameel-teal" />
                  </div>
                  <h3 className="font-bold text-zameel-navy mb-2">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-zameel-navy mb-4">فريقنا</h2>
            <p className="text-muted-foreground">
              الأشخاص وراء بناء زميل
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {team.map((member) => (
              <Card key={member.name} className="border-0 shadow-md hover:shadow-lg transition-shadow group">
                <CardContent className="p-6 text-center">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4 group-hover:scale-105 transition-transform">
                    {member.avatar}
                  </div>
                  <h3 className="font-bold text-lg text-zameel-navy">{member.name}</h3>
                  <p className="text-sm text-zameel-teal font-medium mb-3">{member.role}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{member.bio}</p>
                  
                  <div className="flex justify-center gap-2 mt-4">
                    <button className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-zameel-teal hover:text-white transition-colors">
                      <Linkedin className="w-4 h-4" />
                    </button>
                    <button className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-zameel-teal hover:text-white transition-colors">
                      <Twitter className="w-4 h-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-zameel-navy mb-4">رحلتنا</h2>
            </div>

            <div className="space-y-6">
              {milestones.map((milestone, index) => (
                <div key={index} className="flex gap-6 items-start">
                  <div className="shrink-0 w-20">
                    <span className="text-sm font-bold text-zameel-gold">{milestone.year}</span>
                  </div>
                  <div className="flex-1 pb-6 border-r-2 border-zameel-teal/30 pr-6 relative">
                    <div className="absolute -right-2 top-0 w-4 h-4 rounded-full bg-zameel-teal border-4 border-background" />
                    <p className="font-medium text-zameel-navy">{milestone.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-zameel-navy text-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "15,000+", label: "محامي مسجل" },
              { value: "350+", label: "مكتب محاماة" },
              { value: "500+", label: "فرصة شهرياً" },
              { value: "92%", label: "نسبة الرضا" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl md:text-4xl font-bold text-zameel-gold">{stat.value}</div>
                <div className="text-white/70 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-zameel-teal to-zameel-navy text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <Users className="w-16 h-16 mx-auto mb-6 text-zameel-gold" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            كن جزءاً من قصتنا
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-2xl mx-auto">
            انضم لمجتمع زميل وساعدنا في بناء مستقبل أفضل للمهنة القانونية
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy font-bold px-8 h-14">
                انضم إلينا الآن
                <ArrowLeft className="w-5 h-5 mr-2" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-bold px-8 h-14">
                تواصل معنا
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
