"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search,
  Building2,
  Users,
  Briefcase,
  Crown,
  Eye,
  MapPin,
  ShieldCheck,
  ShieldAlert,
  Download,
  CreditCard,
  FileText,
  Filter,
} from "lucide-react";

const offices = [
  { id: "1", name: "مكتب النور القانوني", city: "القاهرة", subscription: "PRO", activeListings: 8, teamSize: 12, verified: true, joinedAt: "2025-01-10", revenue: 15000 },
  { id: "2", name: "مكتب الأفاق القانونية", city: "الإسكندرية", subscription: "BASIC", activeListings: 3, teamSize: 5, verified: true, joinedAt: "2025-02-15", revenue: 5000 },
  { id: "3", name: "مكتب العدالة", city: "الجيزة", subscription: "FREE", activeListings: 1, teamSize: 2, verified: false, joinedAt: "2025-03-20", revenue: 0 },
  { id: "4", name: "مكتب المستقبل القانوني", city: "المنصورة", subscription: "PRO", activeListings: 12, teamSize: 20, verified: true, joinedAt: "2025-01-05", revenue: 25000 },
  { id: "5", name: "مكتب الشركاء القانونيين", city: "طنطا", subscription: "BASIC", activeListings: 5, teamSize: 8, verified: true, joinedAt: "2025-04-10", revenue: 7500 },
  { id: "6", name: "مكتب السلام للقانون", city: "أسيوط", subscription: "FREE", activeListings: 0, teamSize: 1, verified: false, joinedAt: "2025-06-01", revenue: 0 },
  { id: "7", name: "مجموعة دبي القانونية", city: "دبي", subscription: "PRO", activeListings: 15, teamSize: 25, verified: true, joinedAt: "2024-12-01", revenue: 45000 },
  { id: "8", name: "مكتب حورس", city: "الزقازيق", subscription: "BASIC", activeListings: 4, teamSize: 6, verified: true, joinedAt: "2025-05-15", revenue: 6000 },
];

const subLabels: Record<string, string> = { PRO: "برو", BASIC: "أساسي", FREE: "مجاني" };
const subColors: Record<string, string> = { PRO: "bg-purple-100 text-purple-700", BASIC: "bg-blue-100 text-blue-700", FREE: "bg-gray-100 text-gray-600" };

export default function AdminOfficesPage() {
  const [search, setSearch] = useState("");
  const [subFilter, setSubFilter] = useState("ALL");

  const filtered = offices.filter((o) => {
    const matchSearch = o.name.includes(search) || o.city.includes(search);
    const matchSub = subFilter === "ALL" || o.subscription === subFilter;
    return matchSearch && matchSub;
  });

  const totalRevenue = offices.reduce((a, o) => a + o.revenue, 0);

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="admin" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">دليل المكاتب</h1>
            <p className="text-muted-foreground">جميع المكاتب القانونية المسجلة في المنصة</p>
          </div>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 ml-1" />
            تصدير
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-zameel-navy">{offices.length}</p>
              <p className="text-xs text-muted-foreground">إجمالي المكاتب</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-purple-600">{offices.filter((o) => o.subscription === "PRO").length}</p>
              <p className="text-xs text-muted-foreground">اشتراكات برو</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-blue-600">{offices.filter((o) => o.subscription === "BASIC").length}</p>
              <p className="text-xs text-muted-foreground">اشتراكات أساسية</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-green-600">{totalRevenue.toLocaleString()} ر.س</p>
              <p className="text-xs text-muted-foreground">إجمالي الإيرادات</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="بحث بالاسم أو المدينة..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-10" />
              </div>
              <select value={subFilter} onChange={(e) => setSubFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                <option value="ALL">جميع الاشتراكات</option>
                <option value="PRO">برو</option>
                <option value="BASIC">أساسي</option>
                <option value="FREE">مجاني</option>
              </select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((office) => (
                <Card key={office.id} className="hover:border-zameel-teal/30 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-zameel-navy to-zameel-teal flex items-center justify-center text-white shrink-0">
                        <Building2 className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-sm truncate">{office.name}</h3>
                          {office.verified ? (
                            <ShieldCheck className="w-4 h-4 text-green-500 shrink-0" />
                          ) : (
                            <ShieldAlert className="w-4 h-4 text-yellow-500 shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={subColors[office.subscription]}>{subLabels[office.subscription]}</Badge>
                          <span className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{office.city}</span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center py-2 border-t border-b my-3">
                      <div>
                        <p className="text-lg font-bold text-zameel-navy">{office.activeListings}</p>
                        <p className="text-[10px] text-muted-foreground">إعلان نشط</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-zameel-navy">{office.teamSize}</p>
                        <p className="text-[10px] text-muted-foreground">عضو فريق</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-green-600">{(office.revenue / 1000).toFixed(0)}k</p>
                        <p className="text-[10px] text-muted-foreground">إيرادات</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1 text-xs h-8">
                        <Eye className="w-3 h-3 ml-1" />
                        عرض
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1 text-xs h-8">
                        <CreditCard className="w-3 h-3 ml-1" />
                        إدارة الاشتراك
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <Building2 className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-muted-foreground">لا توجد نتائج مطابقة</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
