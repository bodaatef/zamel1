import Link from "next/link";
import { Scale, Mail, Phone, MapPin } from "lucide-react";

const footerLinks = {
  المنصة: [
    { name: "عن زميل", href: "/about" },
    { name: "كيف يعمل", href: "/how-it-works" },
    { name: "الأسعار", href: "/pricing" },
    { name: "الأسئلة الشائعة", href: "/faq" },
  ],
  للمحامين: [
    { name: "إنشاء حساب", href: "/auth/register?role=lawyer" },
    { name: "تصفح الفرص", href: "/opportunities" },
    { name: "دليل المحامي", href: "/lawyer-guide" },
    { name: "التحقق من الحساب", href: "/verification" },
  ],
  للمكاتب: [
    { name: "إنشاء حساب", href: "/auth/register?type=office" },
    { name: "نشر فرصة", href: "/dashboard/office/opportunities/new" },
    { name: "البحث عن مرشحين", href: "/dashboard/office/candidates" },
    { name: "خطط الاشتراك", href: "/pricing#plans" },
  ],
  قانوني: [
    { name: "سياسة الخصوصية", href: "/privacy" },
    { name: "شروط الاستخدام", href: "/terms" },
    { name: "سياسة حماية البيانات", href: "/data-protection" },
    { name: "حقوق النشر", href: "/copyright" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-zameel-navy text-zameel-sand mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-zameel-teal to-white/20 rounded-xl flex items-center justify-center">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-white">زميل</span>
                <span className="text-xs text-zameel-gold font-medium -mt-1">Zameel</span>
              </div>
            </Link>
            <p className="text-sm text-zameel-sand/70 mb-6 leading-relaxed">
              السوق القانوني العربي الأول الذي يربط المحامين وطلاب الحقوق بأفضل فرص العمل في مكاتب المحاماة.
            </p>
            <div className="space-y-3">
              <a 
                href="mailto:info@zameel.legal" 
                className="flex items-center gap-2 text-sm text-zameel-sand/70 hover:text-zameel-gold transition-colors"
              >
                <Mail className="h-4 w-4" />
                info@zameel.legal
              </a>
              <a 
                href="tel:+201234567890" 
                className="flex items-center gap-2 text-sm text-zameel-sand/70 hover:text-zameel-gold transition-colors"
              >
                <Phone className="h-4 w-4" />
                +20 123 456 7890
              </a>
              <div className="flex items-start gap-2 text-sm text-zameel-sand/70">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>القاهرة، جمهورية مصر العربية</span>
              </div>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-bold text-white mb-4">{title}</h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-zameel-sand/70 hover:text-zameel-gold transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-zameel-sand/50">
            © {new Date().getFullYear()} زميل | Zameel. جميع الحقوق محفوظة.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-zameel-sand/40">
              صُنع بـ ❤️ للمجتمع القانوني العربي
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
