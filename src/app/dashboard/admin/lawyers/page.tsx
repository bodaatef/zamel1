"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Eye,
  Briefcase,
  MapPin,
  Star,
  Filter,
  ChevronLeft,
  ChevronRight,
  Download,
  Scale,
  FileText,
} from "lucide-react";

const lawyers = [
  { id: "1", name: "أحمد محمد علي", specialization: "القانون المدني", city: "القاهرة", verified: true, applications: 12, rating: 4.8, joinedAt: "2025-01-15", status: "ACTIVE" },
  { id: "2", name: "سارة محمود إبراهيم", specialization: "القانون التجاري", city: "الإسكندرية", verified: true, applications: 8, rating: 4.5, joinedAt: "2025-02-20", status: "ACTIVE" },
  { id: "3", name: "نور أحمد حسن", specialization: "قانون الأحوال الشخصية", city: "الجيزة", verified: false, applications: 3, rating: 0, joinedAt: "2025-04-05", status: "PENDING" },
  { id: "4", name: "محمد سعيد عبدالرحمن", specialization: "القانون الجنائي", city: "القاهرة", verified: false, applications: 0, rating: 0, joinedAt: "2025-06-01", status: "PENDING" },
  { id: "5", name: "فاطمة علي حسني", specialization: "التحكيم الدولي", city: "المنصورة", verified: true, applications: 15, rating: 4.9, joinedAt: "2025-05-12", status: "ACTIVE" },
  { id: "6", name: "عمر حسن يوسف", specialization: "قانون العمل", city: "طنطا", verified: true, applications: 6, rating: 4.2, joinedAt: "2025-04-22", status: "ACTIVE" },
  { id: "7", name: "ليلى إبراهيم مصطفى", specialization: "الملكية الفكرية", city: "الإسكندرية", verified: false, applications: 2, rating: 0, joinedAt: "2025-03-30", status: "PENDING" },
  { id: "8", name: "ياسر محمد صلاح", specialization: "القانون الإداري", city: "الزقازيق", verified: true, applications: 9, rating: 4.6, joinedAt: "2025-05-08", status: "ACTIVE" },
  { id: "9", name: "هالة سعيد أحمد", specialization: "قانون العقوبات", city: "بني سويف", verified: true, applications: 4, rating: 4.3, joinedAt: "2025-03-15", status: "ACTIVE" },
  { id: "10", name: "كريم عبدالفتاح", specialization: "القانون المدني", city: "أسيوط", verified: false, applications: 1, rating: 0, joinedAt: "2025-06-10", status: "PENDING" },
];

const specializations = ["الكل", "القانون المدني", "القانون التجاري", "قانون الأحوال الشخصية", "القانون الجنائي", "التحكيم الدولي", "قانون العمل", "الملكية الفكرية", "القانون الإداري"];

export default function AdminLawyersPage() {
  const [search, setSearch] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("ALL");
  const [specFilter, setSpecFilter] = useState("الكل");

  const filtered = lawyers.filter((l) => {
    const matchSearch = l.name.includes(search) || l.specialization.includes(search);
    const matchVerif = verificationFilter === "ALL" || (verificationFilter === "VERIFIED" && l.verified) || (verificationFilter === "UNVERIFIED" && !l.verified);
    const matchSpec = specFilter === "الكل" || l.specialization === specFilter;
    return matchSearch && matchVerif && matchSpec;
  });

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="admin" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">دليل المحامين</h1>
            <p className="text-muted-foreground">جميع المحامين المسجلين في المنصة</p>
          </div>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 ml-1" />
            تصدير
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-zameel-navy">{lawyers.length}</p>
              <p className="text-xs text-muted-foreground">إجمالي المحامين</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-green-600">{lawyers.filter((l) => l.verified).length}</p>
              <p className="text-xs text-muted-foreground">موثقون</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-yellow-600">{lawyers.filter((l) => !l.verified).length}</p>
              <p className="text-xs text-muted-foreground">غير موثقين</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-blue-600">{lawyers.reduce((a, l) => a + l.applications, 0)}</p>
              <p className="text-xs text-muted-foreground">إجمالي الطلبات</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="بحث بالاسم أو التخصص..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-10" />
              </div>
              <div className="flex gap-2">
                <select value={verificationFilter} onChange={(e) => setVerificationFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                  <option value="ALL">جميع حالات التحقق</option>
                  <option value="VERIFIED">موثق</option>
                  <option value="UNVERIFIED">غير موثق</option>
                </select>
                <select value={specFilter} onChange={(e) => setSpecFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                  {specializations.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((lawyer) => (
                <Card key={lawyer.id} className="hover:border-zameel-teal/30 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white font-bold shrink-0">
                        {lawyer.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-sm truncate">{lawyer.name}</h3>
                          {lawyer.verified ? (
                            <ShieldCheck className="w-4 h-4 text-green-500 shrink-0" />
                          ) : (
                            <ShieldAlert className="w-4 h-4 text-yellow-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-zameel-teal font-medium">{lawyer.specialization}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3 h-3" />
                        <span>{lawyer.city}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="w-3 h-3" />
                        <span>{lawyer.applications} طلب</span>
                      </div>
                      {lawyer.rating > 0 && (
                        <div className="flex items-center gap-2">
                          <Star className="w-3 h-3 text-yellow-500" />
                          <span>{lawyer.rating}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 mt-3 pt-3 border-t">
                      <Button variant="outline" size="sm" className="flex-1 text-xs h-8">
                        <Eye className="w-3 h-3 ml-1" />
                        عرض
                      </Button>
                      {!lawyer.verified && (
                        <Button size="sm" className="flex-1 text-xs h-8 bg-green-500 hover:bg-green-600">
                          <ShieldCheck className="w-3 h-3 ml-1" />
                          توثيق
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <Scale className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-muted-foreground">لا توجد نتائج مطابقة</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
