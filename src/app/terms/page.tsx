import Link from "next/link";
import { Scale } from "lucide-react";

export const metadata = {
  title: "شروط الاستخدام | زميل",
  description: "شروط الاستخدام لمنصة زميل - السوق القانوني العربي",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <Link href="/" className="flex items-center justify-center gap-2 mb-12">
          <div className="w-10 h-10 bg-gradient-to-br from-zameel-teal to-zameel-navy rounded-xl flex items-center justify-center shadow-lg">
            <Scale className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-zameel-navy">زميل</span>
        </Link>

        <h1 className="text-3xl font-bold text-zameel-navy mb-8 text-center">شروط الاستخدام</h1>
        <p className="text-muted-foreground text-center mb-12">آخر تحديث: يوليو 2026</p>

        <div className="prose prose-lg max-w-none text-foreground space-y-8" dir="rtl">
          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">1. قبول الشروط</h2>
            <p className="text-muted-foreground leading-relaxed">
              باستخدامك لمنصة &quot;زميل&quot; (&quot;المنصة&quot;)، أنت توافق على هذه الشروط والأحكام. إذا كنت لا توافق على أي من هذه الشروط، يرجى عدم استخدام المنصة.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">2. وصف الخدمة</h2>
            <p className="text-muted-foreground leading-relaxed">
              زميل هي منصة رقمية تربط بين المحامين وطلاب الحقوق وخريجيهم من جهة، ومكاتب وشركات المحاماة من جهة أخرى، وذلك بهدف توفير فرص عمل وتدريب وتغطية جلسات في المجال القانوني.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">3. Eligibility (الeligibility)</h2>
            <p className="text-muted-foreground leading-relaxed">
              يجب أن تكون بعمر 18 عاماً على الأقل لاستخدام المنصة. باستخدامك للمنصة، تقر بأنك تحقق من هذا الشرط.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">4. حساب المستخدم</h2>
            <p className="text-muted-foreground leading-relaxed">
              أنت مسؤول عن الحفاظ على سرية بيانات حسابك وكلمة المرور. أنت مسؤول عن جميع الأنشطة التي تحدث تحت حسابك.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">5. القواعد السلوكية</h2>
            <ul className="text-muted-foreground leading-relaxed list-disc list-inside space-y-2">
              <li>عدم نشر محتوى مزيف أو مضلل</li>
              <li>عدم انتهاك خصوصية المستخدمين الآخرين</li>
              <li>عدم استخدام المنصة لأي أغراض غير قانونية</li>
              <li>عدم محاولة الوصول غير المصرح به إلى أنظمة المنصة</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">6. الملكية الفكرية</h2>
            <p className="text-muted-foreground leading-relaxed">
              جميع المحتويات والتصميم والشعارات والعلامات التجارية على المنصة هي ملك لمنصة زميل أو مرخصيها.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">7. حدود المسؤولية</h2>
            <p className="text-muted-foreground leading-relaxed">
              المنصة تعمل كوسيط بين الأطراف ولا تتحمل المسؤولية عن أي اتفاقيات أو علاقات عمل تنشأ بين المستخدمين. نحن لا نضمن دقة المعلومات المنشورة على المنصة.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">8. التعديلات</h2>
            <p className="text-muted-foreground leading-relaxed">
              نحتفظ بحق تعديل هذه الشروط في أي وقت. سيتم إخطارك بأي تغييرات جوهرية عبر البريد الإلكتروني أو من خلال المنصة.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-zameel-navy mb-3">9. الاتصال بنا</h2>
            <p className="text-muted-foreground leading-relaxed">
              لأي استفسارات حول شروط الاستخدام، يرجى التواصل معنا عبر البريد الإلكتروني: support@zameel.legal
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
