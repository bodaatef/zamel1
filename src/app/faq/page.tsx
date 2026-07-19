"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqCategories = [
  {
    title: "عام",
    icon: "❓",
    faqs: [
      {
        q: "ما هي منصة زميل؟",
        a: "زميل هي أول منصة عربية متخصصة في سوق العمل القانوني. تربط المنصة بين المحامين وطلاب وخريجي الحقوق من جهة، ومكاتب وشركات المحاماة من جهة أخرى، لتسهيل عملية البحث عن فرص عمل والتوظيف في المجال القانوني.",
      },
      {
        q: "هل التسجيل مجاني؟",
        a: "نعم، التسجيل للمحامين مجاني تماماً. يمكنك إنشاء ملفك الشخصي والتقدم للفرص بدون أي رسوم. بالنسبة للمكاتب، هناك خطة مجانية أساسية مع إمكانية الترقية لخطط مدفوعة للحصول على ميزات إضافية.",
      },
      {
        q: "في أي الدول تعمل المنصة؟",
        a: "نبدأ حالياً في جمهورية مصر العربية، ونخطط للتوسع في الدول العربية قريباً. يمكن لأي محامي أو مكتب من أي دولة عربية التسجيل والاستفادة من المنصة.",
      },
    ],
  },
  {
    title: "للمحامين",
    icon: "⚖️",
    faqs: [
      {
        q: "من يمكنه الانضمام كمحامٍ؟",
        a: "يمكن الانضمام لجميع الفئات: طلاب الحقوق (من السنة الثانية فما فوق)، خريجو الحقوق (في انتظار القيد)، المحامون المتدربون، والمحامون المرخصون بجميع درجات القيد.",
      },
      {
        q: "كيف يتم حماية بياناتي؟",
        a: "بياناتك الشخصية (هاتف، بريد إلكتروني، سيرة ذاتية) لا تظهر للمكاتب إلا بعد موافقتك الصريحة على طلب التواصل. حتى ذلك الحين، يرى المكتب فقط معلومات ملفك العامة.",
      },
      {
        q: "ما هي درجات القيد المقبولة؟",
        a: "نقبل جميع درجات القيد المصرية: منتخب (أمام المحاكم الجزئية)، مبزّز (أمام المحاكم الابتدائية)، قابل (أمام محاكم الاستئناف)، ناظر (أمام محاكم الاستئناف العليا)، بالإضافة لدرجات مجلس الدولة.",
      },
      {
        q: "كيف أزيد فرصي في الحصول على وظيفة؟",
        a: "1) أكمل ملفك الشخصي بالتفصيل، 2) تحقق من هويتك برفع كارنيه النقابة، 3) أضف صورة احترافية، 4) اكتب سيرة ذاتية جذابة، 5) تقدم للفرص التي تناسب مهاراتك فعلاً.",
      },
    ],
  },
  {
    title: "للمكاتب",
    icon: "🏢",
    faqs: [
      {
        q: "كيف أنشر فرصة عمل؟",
        a: "بعد تسجيل الدخول وتحقق حسابك، اذهب إلى لوحة التحكم ثم انقر على 'فرصة جديدة'. اتبع المعالج خطوة بخطوة لإدخال تفاصيل الفرصة، المتطلبات، المزايا، وغيرها. يمكنك حفظ المسودة والنشر لاحقاً.",
      },
      {
        q: "كيف أجد المرشحين المناسبين؟",
        a: "في الخطط المدفوعة، يمكنك الوصول لقاعدة بيانات المحامين واستخدام فلاتر متقدمة حسب: التخصص، الخبرة، الموقع، درجة القيد، اللغات، والمزيد. كما يمكنك مراجعة المتقدمين على إعلاناتك.",
      },
      {
        q: "متى يمكنني رؤية بيانات تواصل المتقدم؟",
        a: "بعد مراجعة ملف المتقدم وإعجابك به، يمكنك إرسال 'طلب تواصل'. عند قبول المتقدم للطلب، ستُكشف له بيانات التواصل (وبالعكس). هذا يضمن خصوصية الطرفين.",
      },
      {
        q: "هل يمكنني تعديل أو حذف إعلان؟",
        a: "نعم، يمكنك تعديل الإعلان في أي وقت وهو في حالة مسودة. بعد النشر، يمكنك إيقافه مؤقتاً أو إغلاقه، لكن التعديلات الكبيرة قد تتطلب مراجعة من فريقنا.",
      },
    ],
  },
  {
    title: "الدفع والاشتراكات",
    icon: "💳",
    faqs: [
      {
        q: "ما طرق الدفع المتاحة؟",
        a: "نقبل: البطاقات الائتمانية (Visa, Mastercard)، التحويل البنكي، فودافون كاش، وأنفو. جميع المعاملات مشفرة وآمنة.",
      },
      {
        q: "هل يمكنني استرداد أموالي؟",
        a: "نعم، نقدم سياسة استرداد خلال 14 يوماً من تاريخ الاشتراك إذا لم تكن راضياً عن الخدمة. تواصل مع فريق الدعم لطلب الاسترداد.",
      },
      {
        q: "هل هناك خصم للدفع السنوي؟",
        a: "نعم! تحصل على خصم 20% عند اختيار الدفع السنوي بدلاً من الشهري.",
      },
    ],
  },
  {
    title: "الأمان والخصوصية",
    icon: "🔒",
    faqs: [
      {
        q: "كيف تحمي بياناتي؟",
        a: "نستخدم أعلى معايير الأمان: تشفير SSL/TLS لجميع البيانات، تخزين آمن للبيانات الحساسة، صلاحيات وصول مقيدة، ومراجعات أمان دورية.",
      },
      {
        q: "هل تشارك بياناتي مع أطراف ثالثة؟",
        a: "لا، نحن لا نبيع ولا نشارك بيانات المستخدمين مع أي طرف ثالث لأغراض تسويقية. البيانات تُستخدم فقط لتقديم خدمات المنصة وتحسين تجربة المستخدم.",
      },
      {
        q: "كيف أبلغ عن محتوى أو مستخدم مشبوه؟",
        a: "يمكنك استخدام زر 'إبلاغ' الموجود بجانب كل إعلان أو ملف شخصي. كما يمكنك التواصل معنا عبر support@zameel.legal مع تفاصيل البلاغ.",
      },
    ],
  },
];

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className="border-0 shadow-sm overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-right p-5 flex items-center justify-between gap-4 hover:bg-muted/30 transition-colors"
      >
        <span className="font-bold text-zameel-navy">{question}</span>
        <ChevronDown 
          className={`w-5 h-5 text-muted-foreground shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>
      {isOpen && (
        <div className="px-5 pb-5 border-t">
          <p className="text-muted-foreground pt-4 leading-relaxed">{answer}</p>
        </div>
      )}
    </Card>
  );
}

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="bg-gradient-to-br from-zameel-navy to-zameel-teal text-white py-16 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <HelpCircle className="w-16 h-16 mx-auto mb-6 text-zameel-gold" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">الأسئلة الشائعة</h1>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            إجابات على أكثر الأسئلة شيوعاً حول منصة زميل وكيفية استخدامها
          </p>
        </div>
      </section>

      {/* FAQ Categories */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto space-y-12">
            {faqCategories.map((category) => (
              <div key={category.title}>
                <h2 className="text-xl font-bold text-zameel-navy mb-6 flex items-center gap-2">
                  <span className="text-2xl">{category.icon}</span>
                  {category.title}
                </h2>
                <div className="space-y-3">
                  {category.faqs.map((faq, index) => (
                    <FAQItem key={index} question={faq.q} answer={faq.a} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Still Have Questions */}
      <section className="py-16 bg-zameel-sand/50">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-zameel-navy mb-4">لم تجد إجابتك؟</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            فريقنا جاهز لمساعدتك. تواصل معنا وسنجيب على جميع استفساراتك.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="mailto:support@zameel.legal">
              <button className="bg-zameel-teal hover:bg-zameel-teal/90 text-white px-8 h-12 rounded-lg font-medium transition-colors">
                راسلنا بالبريد
              </button>
            </a>
            <a href="https://wa.me/201234567890" target="_blank" rel="noopener noreferrer">
              <button className="bg-green-500 hover:bg-green-600 text-white px-8 h-12 rounded-lg font-medium transition-colors">
                تواصل عبر واتساب
              </button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
