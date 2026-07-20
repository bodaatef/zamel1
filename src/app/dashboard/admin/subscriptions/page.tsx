"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  CreditCard,
  Search,
  Crown,
  Star,
  Building2,
  TrendingUp,
  DollarSign,
  Users,
  Eye,
  Settings,
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
  Calendar,
  CheckCircle2,
  XCircle,
  BarChart3,
  PieChart,
} from "lucide-react";

const subscriptions = [
  { id: "1", officeName: "مكتب النور القانوني", plan: "PRO", status: "ACTIVE", startDate: "2025-01-10", endDate: "2026-01-10", amount: 1200, currency: "ر.س", autoRenew: true, listings: 8 },
  { id: "2", officeName: "مكتب الأفاق القانونية", plan: "BASIC", status: "ACTIVE", startDate: "2025-02-15", endDate: "2025-08-15", amount: 500, currency: "ر.س", autoRenew: true, listings: 3 },
  { id: "3", officeName: "مكتب العدالة", plan: "FREE", status: "ACTIVE", startDate: "2025-03-20", endDate: "2025-06-20", amount: 0, currency: "ر.س", autoRenew: false, listings: 1 },
  { id: "4", officeName: "مكتب المستقبل القانوني", plan: "PRO", status: "ACTIVE", startDate: "2025-01-05", endDate: "2026-01-05", amount: 1200, currency: "ر.س", autoRenew: true, listings: 12 },
  { id: "5", officeName: "مكتب الشركاء القانونيين", plan: "BASIC", status: "ACTIVE", startDate: "2025-04-10", endDate: "2025-10-10", amount: 500, currency: "ر.س", autoRenew: false, listings: 5 },
  { id: "6", officeName: "مكتب السلام للقانون", plan: "FREE", status: "ACTIVE", startDate: "2025-06-01", endDate: "2025-09-01", amount: 0, currency: "ر.س", autoRenew: false, listings: 0 },
  { id: "7", officeName: "مجموعة دبي القانونية", plan: "PRO", status: "ACTIVE", startDate: "2024-12-01", endDate: "2025-12-01", amount: 1200, currency: "ر.س", autoRenew: true, listings: 15 },
  { id: "8", officeName: "مكتب حورس", plan: "BASIC", status: "EXPIRED", startDate: "2024-11-15", endDate: "2025-05-15", amount: 500, currency: "ر.س", autoRenew: false, listings: 4 },
];

const planLabels: Record<string, string> = { PRO: "برو", BASIC: "أساسي", FREE: "مجاني" };
const planColors: Record<string, string> = { PRO: "bg-purple-100 text-purple-700", BASIC: "bg-blue-100 text-blue-700", FREE: "bg-gray-100 text-gray-600" };
const statusLabels: Record<string, string> = { ACTIVE: "نشط", EXPIRED: "منتهي" };
const statusColors: Record<string, string> = { ACTIVE: "bg-green-100 text-green-700", EXPIRED: "bg-red-100 text-red-700" };

export default function AdminSubscriptionsPage() {
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("ALL");

  const filtered = subscriptions.filter((s) => {
    const matchSearch = s.officeName.includes(search);
    const matchPlan = planFilter === "ALL" || s.plan === planFilter;
    return matchSearch && matchPlan;
  });

  const proCount = subscriptions.filter((s) => s.plan === "PRO").length;
  const basicCount = subscriptions.filter((s) => s.plan === "BASIC").length;
  const freeCount = subscriptions.filter((s) => s.plan === "FREE").length;
  const totalRevenue = subscriptions.reduce((a, s) => a + s.amount, 0);
  const monthlyRevenue = totalRevenue / 12;

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="admin" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">الاشتراكات</h1>
            <p className="text-muted-foreground">إدارة اشتراكات المكاتب القانونية</p>
          </div>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 ml-1" />
            تصدير التقرير
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-zameel-navy">{subscriptions.length}</p>
              <p className="text-xs text-muted-foreground">إجمالي الاشتراكات</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-green-600">{totalRevenue.toLocaleString()} ر.س</p>
              <p className="text-xs text-muted-foreground">الإيرادات الإجمالية</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-blue-600">{monthlyRevenue.toLocaleString()} ر.س</p>
              <p className="text-xs text-muted-foreground">متوسط الإيرادات الشهرية</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-purple-600">{subscriptions.filter((s) => s.autoRenew).length}</p>
              <p className="text-xs text-muted-foreground">تجديد تلقائي</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <PieChart className="w-4 h-4" />
                توزيع الخطط
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-purple-500" />
                    <span className="text-sm">برو</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{proCount}</span>
                    <Badge className="bg-purple-100 text-purple-700 text-[10px]">{Math.round((proCount / subscriptions.length) * 100)}%</Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span className="text-sm">أساسي</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{basicCount}</span>
                    <Badge className="bg-blue-100 text-blue-700 text-[10px]">{Math.round((basicCount / subscriptions.length) * 100)}%</Badge>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-gray-400" />
                    <span className="text-sm">مجاني</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{freeCount}</span>
                    <Badge className="bg-gray-100 text-gray-600 text-[10px]">{Math.round((freeCount / subscriptions.length) * 100)}%</Badge>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <div className="w-full h-3 rounded-full bg-gray-100 overflow-hidden flex">
                  <div className="bg-purple-500 h-full" style={{ width: `${(proCount / subscriptions.length) * 100}%` }} />
                  <div className="bg-blue-500 h-full" style={{ width: `${(basicCount / subscriptions.length) * 100}%` }} />
                  <div className="bg-gray-400 h-full" style={{ width: `${(freeCount / subscriptions.length) * 100}%` }} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                إيرادات حسب الخطة (شهرياً)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-purple-50">
                  <Crown className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                  <p className="text-2xl font-bold text-purple-700">{(proCount * 100).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">برو (ر.س/شهر)</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-blue-50">
                  <Star className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                  <p className="text-2xl font-bold text-blue-700">{(basicCount * 83.33).toFixed(0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">أساسي (ر.س/شهر)</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-gray-50">
                  <Building2 className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-2xl font-bold text-gray-600">0</p>
                  <p className="text-xs text-muted-foreground">مجاني (ر.س/شهر)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="بحث باسم المكتب..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-10" />
              </div>
              <select value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                <option value="ALL">جميع الخطط</option>
                <option value="PRO">برو</option>
                <option value="BASIC">أساسي</option>
                <option value="FREE">مجاني</option>
              </select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-right text-muted-foreground">
                    <th className="pb-3 font-medium">المكتب</th>
                    <th className="pb-3 font-medium">الخطة</th>
                    <th className="pb-3 font-medium">الحالة</th>
                    <th className="pb-3 font-medium">المبلغ</th>
                    <th className="pb-3 font-medium">تاريخ البدء</th>
                    <th className="pb-3 font-medium">تاريخ الانتهاء</th>
                    <th className="pb-3 font-medium">التجديد</th>
                    <th className="pb-3 font-medium text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((sub) => (
                    <tr key={sub.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{sub.officeName}</span>
                        </div>
                      </td>
                      <td className="py-3"><Badge className={planColors[sub.plan]}>{planLabels[sub.plan]}</Badge></td>
                      <td className="py-3"><Badge className={statusColors[sub.status]}>{statusLabels[sub.status]}</Badge></td>
                      <td className="py-3 font-medium">{sub.amount > 0 ? `${sub.amount} ${sub.currency}` : "مجاني"}</td>
                      <td className="py-3 text-muted-foreground text-xs">{sub.startDate}</td>
                      <td className="py-3 text-muted-foreground text-xs">{sub.endDate}</td>
                      <td className="py-3">
                        {sub.autoRenew ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-gray-400" />
                        )}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-center gap-1">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Settings className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <CreditCard className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-muted-foreground">لا توجد نتائج مطابقة</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
