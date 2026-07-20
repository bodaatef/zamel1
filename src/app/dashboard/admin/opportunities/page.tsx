"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Briefcase,
  Search,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Users,
  MapPin,
  Calendar,
  Building2,
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";

const opportunities = [
  { id: "1", title: "محامي متدرب - قسم العقود التجارية", office: "مكتب النور القانوني", city: "القاهرة", status: "ACTIVE", applications: 24, createdAt: "2025-07-15", deadline: "2025-08-15", type: "دوام كامل" },
  { id: "2", title: "باحث قانوني - التحكيم الدولي", office: "مكتب المستقبل القانوني", city: "الإسكندرية", status: "ACTIVE", applications: 18, createdAt: "2025-07-10", deadline: "2025-08-01", type: "دوام جزئي" },
  { id: "3", title: "محامي استئناف - محاكم الجيزة", office: "مكتب الشركاء", city: "الجيزة", status: "ACTIVE", applications: 31, createdAt: "2025-07-08", deadline: "2025-08-10", type: "دوام كامل" },
  { id: "4", title: "سكرتير قانوني", office: "مكتب العدالة", city: "المنصورة", status: "CLOSED", applications: 45, createdAt: "2025-06-01", deadline: "2025-07-01", type: "دوام كامل" },
  { id: "5", title: "محامي جنائي - قضايا معقدة", office: "مجموعة دبي القانونية", city: "دبي", status: "ACTIVE", applications: 12, createdAt: "2025-07-12", deadline: "2025-08-20", type: "عقود" },
  { id: "6", title: "مساعد باحث - الأبحاث القانونية", office: "مكتب النور القانوني", city: "القاهرة", status: "CLOSED", applications: 28, createdAt: "2025-05-20", deadline: "2025-06-20", type: "دوام جزئي" },
  { id: "7", title: "محامي أحوال شخصية", office: "مكتب حورس", city: "الزقازيق", status: "ACTIVE", applications: 7, createdAt: "2025-07-16", deadline: "2025-08-25", type: "دوام كامل" },
  { id: "8", title: "مستشار قانوني - الشركات", office: "مكتب الأفاق", city: "طنطا", status: "DRAFT", applications: 0, createdAt: "2025-07-18", deadline: "", type: "دوام كامل" },
  { id: "9", title: "محامي متدرب - قسم النزاعات", office: "مكتب المستقبل القانوني", city: "الإسكندرية", status: "ACTIVE", applications: 9, createdAt: "2025-07-14", deadline: "2025-08-14", type: "تدريب" },
  { id: "10", title: "كاتب عدل", office: "مكتب السلام", city: "أسيوط", status: "CLOSED", applications: 15, createdAt: "2025-04-10", deadline: "2025-05-10", type: "دوام كامل" },
];

const statusLabels: Record<string, string> = { ACTIVE: "نشط", CLOSED: "مغلق", DRAFT: "مسودة" };
const statusColors: Record<string, string> = { ACTIVE: "bg-green-100 text-green-700", CLOSED: "bg-gray-100 text-gray-600", DRAFT: "bg-yellow-100 text-yellow-700" };

export default function AdminOpportunitiesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = opportunities.filter((o) => {
    const matchSearch = o.title.includes(search) || o.office.includes(search);
    const matchStatus = statusFilter === "ALL" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const activeCount = opportunities.filter((o) => o.status === "ACTIVE").length;
  const closedCount = opportunities.filter((o) => o.status === "CLOSED").length;
  const totalApps = opportunities.reduce((a, o) => a + o.applications, 0);

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="admin" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">نظرة عامة على الفرص</h1>
            <p className="text-muted-foreground">جميع الفرص المنشورة في المنصة</p>
          </div>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 ml-1" />
            تصدير
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-zameel-navy">{opportunities.length}</p>
              <p className="text-xs text-muted-foreground">إجمالي الفرص</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-green-600">{activeCount}</p>
              <p className="text-xs text-muted-foreground">فرص نشطة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-gray-500">{closedCount}</p>
              <p className="text-xs text-muted-foreground">فرص مغلقة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-blue-600">{totalApps}</p>
              <p className="text-xs text-muted-foreground">إجمالي الطلبات</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="بحث بالاسم أو المكتب..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-10" />
              </div>
              <div className="flex gap-2">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                  <option value="ALL">جميع الحالات</option>
                  <option value="ACTIVE">نشط</option>
                  <option value="CLOSED">مغلق</option>
                  <option value="DRAFT">مسودة</option>
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-right text-muted-foreground">
                    <th className="pb-3 font-medium">الفرصة</th>
                    <th className="pb-3 font-medium">المكتب</th>
                    <th className="pb-3 font-medium">المدينة</th>
                    <th className="pb-3 font-medium">النوع</th>
                    <th className="pb-3 font-medium">الطلبات</th>
                    <th className="pb-3 font-medium">الحالة</th>
                    <th className="pb-3 font-medium">الموعد النهائي</th>
                    <th className="pb-3 font-medium text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((opp) => (
                    <tr key={opp.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="py-3">
                        <p className="font-medium text-sm">{opp.title}</p>
                        <p className="text-xs text-muted-foreground">{opp.createdAt}</p>
                      </td>
                      <td className="py-3">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Building2 className="w-3 h-3" />
                          {opp.office}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          {opp.city}
                        </span>
                      </td>
                      <td className="py-3"><Badge variant="outline" className="text-[10px]">{opp.type}</Badge></td>
                      <td className="py-3">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3 text-muted-foreground" />
                          {opp.applications}
                        </span>
                      </td>
                      <td className="py-3"><Badge className={statusColors[opp.status]}>{statusLabels[opp.status]}</Badge></td>
                      <td className="py-3 text-muted-foreground text-xs">{opp.deadline || "—"}</td>
                      <td className="py-3">
                        <div className="flex items-center justify-center gap-1">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Eye className="w-4 h-4" />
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
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-muted-foreground">لا توجد نتائج مطابقة</p>
              </div>
            )}
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <p className="text-sm text-muted-foreground">عرض 1-{filtered.length} من {opportunities.length}</p>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" disabled><ChevronRight className="w-4 h-4" /></Button>
                <Button variant="outline" size="sm" className="bg-zameel-teal text-white">1</Button>
                <Button variant="outline" size="sm" disabled><ChevronLeft className="w-4 h-4" /></Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
