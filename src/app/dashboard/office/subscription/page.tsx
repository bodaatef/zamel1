"use client";

import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Briefcase, Users, CreditCard, ArrowLeft } from "lucide-react";

const plans = [
  {
    name: "مجاني",
    price: "0",
    period: "شرياً",
    features: ["3 إعلانات نشطة", "1 مستخدم", "دعم أساسي"],
    current: false,
  },
  {
    name: "أساسي",
    price: "299",
    period: "شهرياً",
    features: ["10 إعلانات نشطة", "3 مستخدمين", "دعم مميز", "إحصائيات متقدمة"],
    current: true,
    highlight: true,
  },
  {
    name: "احترافي",
    price: "799",
    period: "شهرياً",
    features: ["إعلانات غير محدودة", "مستخدمين غير محدودين", "دعم خاص", "API access", "براند مخصص"],
    current: false,
  },
];

const billingHistory = [
  { id: "1", date: "2026-07-01", amount: "299", status: "PAID", invoice: "INV-2026-07" },
  { id: "2", date: "2026-06-01", amount: "299", status: "PAID", invoice: "INV-2026-06" },
  { id: "3", date: "2026-05-01", amount: "299", status: "PAID", invoice: "INV-2026-05" },
];

const usage = [
  { label: "الإعلانات النشطة", used: 4, limit: 10, icon: Briefcase },
  { label: "أعضاء الفريق", used: 3, limit: 3, icon: Users },
];

export default function SubscriptionPage() {
  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="office" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-zameel-navy">الاشتراك</h1>
          <p className="text-muted-foreground">إدارة خطتك واستهلاكك</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {plans.map((plan) => (
            <Card key={plan.name} className={`relative ${plan.highlight ? "border-2 border-zameel-teal shadow-lg" : ""}`}>
              {plan.current && <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-zameel-teal">الخطة الحالية</Badge>}
              <CardHeader className="text-center pt-8">
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <div className="mt-2">
                  <span className="text-3xl font-bold text-zameel-navy">{plan.price}</span>
                  <span className="text-sm text-muted-foreground mr-1">ر.س / {plan.period}</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button variant={plan.current ? "outline" : "default"} className={`w-full ${!plan.current ? "bg-zameel-teal hover:bg-zameel-teal/90" : ""}`} disabled={plan.current}>
                  {plan.current ? "الخطة الحالية" : "ترقية"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader><CardTitle className="text-base">الاستهلاك الحالي</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {usage.map((u) => (
                  <div key={u.label}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm flex items-center gap-2"><u.icon className="w-4 h-4" />{u.label}</span>
                      <span className="text-sm font-bold">{u.used} / {u.limit}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-zameel-teal rounded-full transition-all" style={{ width: `${(u.used / u.limit) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">سجل الفواتير</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {billingHistory.map((b) => (
                  <div key={b.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="text-sm font-medium">{b.invoice}</p>
                      <p className="text-xs text-muted-foreground">{b.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-sm">{b.amount} ر.س</span>
                      <Badge className="bg-green-100 text-green-700">مدفوع</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
