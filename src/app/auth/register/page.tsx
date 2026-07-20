"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Scale, Mail, Lock, Eye, EyeOff, User, Users, Building2 } from "lucide-react";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialType = searchParams.get("type") || "lawyer";

  const [userType, setUserType] = useState(initialType);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [lawyerStatus, setLawyerStatus] = useState("");

  const LAWYER_ROLE_MAP: Record<string, string> = {
    student: "LAW_STUDENT",
    graduate: "LAW_GRADUATE",
    trainee: "TRAINEE_LAWYER",
    registered: "REGISTERED_LAWYER",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !agreeTerms) return;

    setIsLoading(true);
    setError("");
    try {
      const role = userType === "office" ? "OFFICE_OWNER" : (LAWYER_ROLE_MAP[lawyerStatus] || "LAW_STUDENT");
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          userType,
          lawyerStatus: userType === "lawyer" ? lawyerStatus : undefined,
          role,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || "خطأ في إنشاء الحساب");
        return;
      }
      if (userType === "office") {
        router.push("/dashboard/office");
      } else {
        router.push("/dashboard/lawyer");
      }
    } catch {
      setError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zameel-sand/50 to-background py-8 px-4">
      <div className="w-full max-w-lg mx-auto">
        <Link href="/" className="flex items-center justify-center gap-2 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-zameel-teal to-zameel-navy rounded-xl flex items-center justify-center shadow-lg">
            <Scale className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-zameel-navy">زميل</span>
        </Link>

        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl">أنشئ حسابك مجاناً</CardTitle>
            <CardDescription>انضم لآلاف المحامين والمكاتب على منصة زميل</CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm text-center">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                onClick={() => setUserType("lawyer")}
                className={`p-4 rounded-xl border-2 transition-all ${
                  userType === "lawyer"
                    ? "border-zameel-teal bg-zameel-teal/5"
                    : "border-border hover:border-muted-foreground/30"
                }`}
              >
                <Users className={`w-6 h-6 mx-auto mb-2 ${userType === "lawyer" ? "text-zameel-teal" : "text-muted-foreground"}`} />
                <span className={`font-bold text-sm ${userType === "lawyer" ? "text-zameel-teal" : ""}`}>
                  محامٍ / طالب حقوق
                </span>
                <p className="text-xs text-muted-foreground mt-1">للبحث عن فرص عمل</p>
              </button>

              <button
                type="button"
                onClick={() => setUserType("office")}
                className={`p-4 rounded-xl border-2 transition-all ${
                  userType === "office"
                    ? "border-zameel-gold bg-zameel-gold/5"
                    : "border-border hover:border-muted-foreground/30"
                }`}
              >
                <Building2 className={`w-6 h-6 mx-auto mb-2 ${userType === "office" ? "text-zameel-gold" : "text-muted-foreground"}`} />
                <span className={`font-bold text-sm ${userType === "office" ? "text-zameel-gold" : ""}`}>
                  مكتب محاماة
                </span>
                <p className="text-xs text-muted-foreground mt-1">لنشر فرص التوظيف</p>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium flex items-center gap-2">
                  <User className="w-4 h-4" />
                  الاسم الكامل *
                </label>
                <Input
                  id="name"
                  placeholder={userType === "office" ? "اسم المكتب أو الشركة" : "الاسم الكامل"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-12"
                  autoComplete="name"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="reg-email" className="text-sm font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  البريد الإلكتروني *
                </label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12"
                  dir="ltr"
                  autoComplete="username"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="reg-password" className="text-sm font-medium flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  كلمة المرور *
                </label>
                <div className="relative">
                  <Input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                    className="h-12 pl-12"
                    dir="ltr"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">8 أحرف على الأقل</p>
              </div>

              {userType === "lawyer" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">ما هي حالتك الحالية؟</label>
                  <Select value={lawyerStatus} onValueChange={setLawyerStatus}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="اختر حالتك" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">طالب حقوق</SelectItem>
                      <SelectItem value="graduate">خريج حقوق (لم يقيد بعد)</SelectItem>
                      <SelectItem value="trainee">محامي تحت التدريب</SelectItem>
                      <SelectItem value="registered">محامي مقيد بالنقابة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex items-start space-x-3 space-x-reverse pt-2">
                <Checkbox
                  id="terms"
                  checked={agreeTerms}
                  onCheckedChange={(checked) => setAgreeTerms(checked as boolean)}
                  className="mt-0.5"
                />
                <label htmlFor="terms" className="text-sm cursor-pointer leading-relaxed">
                  أوافق على{" "}
                  <Link href="/terms" className="text-zameel-teal underline hover:no-underline">شروط الاستخدام</Link>{" "}
                  و{" "}
                  <Link href="/privacy" className="text-zameel-teal underline hover:no-underline">سياسة الخصوصية</Link>
                </label>
              </div>

              <Button
                type="submit"
                disabled={isLoading || !name || !email || !password || !agreeTerms}
                className="w-full h-12 bg-zameel-teal hover:bg-zameel-teal/90 text-white font-bold text-base mt-4"
              >
                {isLoading ? "جارِ إنشاء الحساب..." : `إنشاء حساب ${userType === "office" ? "مكتب" : "محامي"}`}
                {!isLoading && <span className="mr-2">←</span>}
              </Button>
            </form>

            <p className="text-center text-sm mt-6">
              لديك حساب بالفعل؟{" "}
              <Link href="/auth/login" className="text-zameel-teal font-medium hover:underline">
                سجّل دخولك
              </Link>
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          بحسابك في زميل، توافق على استخدام بياناتك وفقاً لـ{" "}
          <Link href="/privacy" className="underline hover:text-zameel-teal">سياسة الخصوصية</Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">جاري التحميل...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
