"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, Clock, Users, Gift, ArrowLeft, Mail } from "lucide-react";

export default function WaitlistPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [userType, setUserType] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name || !userType) return;

    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsLoading(false);
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-zameel-navy via-zameel-teal to-zameel-navy text-white py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-zameel-gold/20 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <Clock className="w-16 h-16 mx-auto mb-6 text-zameel-gold" />
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              قائمة الانتظار
            </h1>
            <p className="text-lg text-white/80 leading-relaxed mb-6">
              منصة زميل قيد الإطلاق! سجّل الآن في قائمة الانتظار واحصل على 
              وصول مبكر ومزايا حصرية عند الإطلاق.
            </p>

            <div className="flex items-center justify-center gap-2 text-sm bg-white/10 rounded-full px-4 py-2 inline-flex">
              <Users className="w-4 h-4" />
              <span>انضم لـ <strong className="text-zameel-gold">2,847+</strong> شخص في قائمة الانتظار</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 bg-background -mt-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="max-w-lg mx-auto">
            {!isSubmitted ? (
              <Card className="shadow-xl border-0">
                <CardHeader className="text-center pb-2">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center mx-auto mb-4">
                    <Mail className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl">سجّل اهتمامك</CardTitle>
                  <CardDescription>
                    احصل على إشعار فوري عند افتتاح المنصة
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-sm font-medium">
                        الاسم الكامل *
                      </label>
                      <Input
                        id="name"
                        placeholder="أدخل اسمك الكامل"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="h-12"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium">
                        البريد الإلكتروني *
                      </label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="example@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="h-12"
                        dir="ltr"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium block">
                        أنتَ... *
                      </label>
                      <Select value={userType} onValueChange={setUserUserType => setUserType(setUserUserType)}>
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="اختر نوعك" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lawyer">محامٍ / محامية</SelectItem>
                          <SelectItem value="law_student">طالب حقوق</SelectItem>
                          <SelectItem value="law_graduate">خريج حقوق</SelectItem>
                          <SelectItem value="office_owner">صاحب مكتب محاماة</SelectItem>
                          <SelectItem value="hr">مسؤول توظيف في مكتب</SelectItem>
                          <SelectItem value="other">أخرى</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      type="submit"
                      disabled={isLoading || !email || !name || !userType}
                      className="w-full h-12 bg-zameel-teal hover:bg-zameel-teal/90 text-white font-bold text-base"
                    >
                      {isLoading ? "جارِ التسجيل..." : "انضم لقائمة الانتظار"}
                      {!isLoading && <ArrowLeft className="w-5 h-5 mr-2" />}
                    </Button>
                  </form>

                  <p className="text-xs text-muted-foreground text-center mt-4">
                    بالتسجيل، أنت توافق على تلقي إشعارات بريدية من زميل. 
                    يمكن إلغاء الاشتراك في أي وقت.
                  </p>
                </CardContent>
              </Card>
            ) : (
              /* Success State */
              <Card className="shadow-xl border-0 border-green-200 bg-green-50 dark:bg-green-900/10">
                <CardContent className="p-8 text-center">
                  <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-green-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-zameel-navy mb-3">
                    تم التسجيل بنجاح!
                  </h2>
                  <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                    شكراً {name}! سنتواصل معك بمجرد أن تكون المنصة جاهزة. 
                    ترقب رسالتنا قريباً على {email}
                  </p>
                  
                  <div className="bg-white dark:bg-muted p-4 rounded-lg space-y-2 text-sm">
                    <p className="font-medium text-zameel-navy">ما الخطوة التالية؟</p>
                    <ul className="space-y-1 text-muted-foreground text-right pr-4">
                      <li>✓ تأكد من بريدك الإلكتروني</li>
                      <li>✓ أضف info@zameel.legal لقائمة جهات الاتصال</li>
                      <li>✓ تابعنا على وسائل التواصل لأحدث الأخبار</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Benefits */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  icon: Gift,
                  title: "وصول مبكر",
                  desc: "كن أول من يجرب المنصة",
                },
                {
                  icon: Users,
                  title: "مزايا حصرية",
                  desc: "خصومات على الاشتراكات",
                },
                {
                  icon: Clock,
                  title: "إشعارات أولاً",
                  desc: "اعرف قبل الجميع",
                },
              ].map((benefit) => (
                <Card key={benefit.title} className="border-0 shadow-sm text-center">
                  <CardContent className="p-4">
                    <benefit.icon className="w-8 h-8 mx-auto mb-2 text-zameel-teal" />
                    <h3 className="font-bold text-sm text-zameel-navy">{benefit.title}</h3>
                    <p className="text-xs text-muted-foreground">{benefit.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-zameel-navy text-center mb-8">
              أسئلة شائعة عن قائمة الانتظار
            </h2>

            <div className="space-y-4">
              {[
                {
                  q: "متى ستُطلق المنصة؟",
                  a: "نخطط للإطلاق الرسمي في Q2 2024. سيحصل أعضاء قائمة الانتظار على وصول مبكر قبل ذلك.",
                },
                {
                  q: "هل التسجيل يلتزم بأي شيء؟",
                  a: "لا، التسجيل في قائمة الانتظار مجاني تماماً ولا يلتزمك بأي شيء. مجرد إشعار عند الجاهزية.",
                },
                {
                  q: "هل سأحصل على خصم؟",
                  a: "نعم! جميع أعضاء قائمة الانتظار سيحصلون على خصم حصري على اشتراكهم الأول.",
                },
              ].map((faq, index) => (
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
    </div>
  );
}
