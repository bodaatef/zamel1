import Link from "next/link";
import { Scale } from "lucide-react";

export const metadata = {
  title: "سياسة الخصوصية | زميل",
  description: "سياسة الخصوصية لمنصة زميل - السوق القانوني العربي",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <Link href="/" className="flex items-center justify-center gap-2 mb-12">
          <div className="w-10 h-10 bg-gradient-to-br from-zameel-teal to-zameel-navy rounded-xl flex items-center justify-center shadow-lg">
            <Scale className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-zameel-navy">زميل</span>
        </Link>

        <h1 className="text-3xl font-bold text-zameel-navy mb-8 text-center">سياسة الخصوصية</h1>
        <p className="text-muted-foreground text-center mb-12">آخر تحديث: يوليو 2026</p>

        <div className="prose prose-lg max-w-none text-foreground space-y-8" dir="rtl">
          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">1. مقدمة</h2>
            <p className="text-muted-foreground leading-relaxed">
              نحن في منصة زميل نحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية. تصف هذه السياسة كيفية جمع واستخدام وحماية معلوماتك عند استخدام المنصة.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">2. البيانات التي نجمعها</h2>
            <ul className="text-muted-foreground leading-relaxed list-disc list-inside space-y-2">
              <li><strong>بيانات التسجيل:</strong> الاسم والبريد الإلكتروني وكلمة المرور (مشفرة)</li>
              <li><strong>الملف الشخصي:</strong> السيرة الذاتية والشهادات وخبراتك المهنية (اختياري)</li>
              <li><strong>بيانات الاستخدام:</strong> كيفية تفاعلك مع المنصة لتحسين تجربتك</li>
              <li><strong>بيانات الجهاز:</strong> نوع المتصفح وعنوان IP لتحسين الأمان</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">3. كيفية استخدام بياناتك</h2>
            <ul className="text-muted-foreground leading-relaxed list-disc list-inside space-y-2">
              <li>توفير وتحسين خدمات المنصة</li>
              <li>تمكين التواصل بين المحامين ومكاتب المحاماة</li>
              <li>إرسال إشعارات متعلقة بحسابك وفرص العمل</li>
              <li>ضمان أمان المنصة ومنع الاحتيال</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">4. حماية بياناتك</h2>
            <p className="text-muted-foreground leading-relaxed">
              نستخدم تقنيات تشفير متقدمة لحماية بياناتك. كلمات المرور مشفرة باستخدام bcrypt، ونستخدم HTTPS لجميع الاتصالات. لا نقوم ببيع بياناتك لأي طرف ثالث.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">5. مشاركة البيانات</h2>
            <p className="text-muted-foreground leading-relaxed">
              قد نشارك معلوماتك المحدودة (الاسم والبريد الإلكتروني) مع مكاتب المحاماة فقط عندما تقدم طلباً لوظيفة أو فرصة عمل. لن نشارك بياناتك مع أطراف ثالثة لأغراض تسويقية.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">6. حقوقك</h2>
            <ul className="text-muted-foreground leading-relaxed list-disc list-inside space-y-2">
              <li>الوصول إلى بياناتك الشخصية</li>
              <li>تعديل أو تحديث بياناتك</li>
              <li>حذف حسابك وبياناتك</li>
              <li>الاعتراض على معالجة بياناتك</li>
              <li>تصدير بياناتك بصيغة مناسبة</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">7. ملفات تعريف الارتباط</h2>
            <p className="text-muted-foreground leading-relaxed">
              نستخدم ملفات تعريف الارتباط الضرورية لتشغيل المنصة وتحسين تجربتك. يمكنك التحكم في إعدادات ملفات تعريف الارتباط من متصفحك.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">8. الاحتفاظ بالبيانات</h2>
            <p className="text-muted-foreground leading-relaxed">
              نحتفظ ببياناتك طالما أن حسابك نشط. عند حذف حسابك، سنحذف بياناتك الشخصية خلال 30 يوماً مع الاحتفاظ بالبيانات المطلوب قانونياً الاحتفاظ بها.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">9. التواصل معنا</h2>
            <p className="text-muted-foreground leading-relaxed">
              لأي استفسارات حول سياسة الخصوصية، يرجى التواصل عبر البريد الإلكتروني: privacy@zameel.legal
            </p>
          </section>
        </div>

        <div className="mt-12 text-center">
          <Link href="/" className="text-zameel-teal hover:underline font-medium">العودة إلى الصفحة الرئيسية</Link>
        </div>
      </div>
    </div>
  );
}
