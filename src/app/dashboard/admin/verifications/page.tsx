"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Shield,
  ShieldCheck,
  ShieldX,
  CheckCircle2,
  XCircle,
  FileText,
  Clock,
  Eye,
  Search,
  Filter,
  AlertCircle,
  Download,
  User,
  Building2,
  Calendar,
} from "lucide-react";

const verificationRequests = [
  { id: "1", name: "محمد أحمد سعيد", type: "LAWYER", specialization: "القانون المدني", city: "القاهرة", submittedAt: "2025-07-18T10:30:00", documents: ["كارنيه النقابة", "بطاقة الرقم القومي", "شهادة التخرج"], status: "PENDING" },
  { id: "2", name: "سارة محمود إبراهيم", type: "LAWYER", specialization: "القانون التجاري", city: "الإسكندرية", submittedAt: "2025-07-17T14:20:00", documents: ["كارنيه النقابة", "شهادة خبرة"], status: "PENDING" },
  { id: "3", name: "مكتب النور القانوني", type: "OFFICE", specialization: "", city: "الجيزة", submittedAt: "2025-07-16T09:15:00", documents: ["سجل تجاري", "بطاقة ضريبية", "عقد التأسيس"], status: "PENDING" },
  { id: "4", name: "خالد إبراهيم حسن", type: "LAWYER", specialization: "القانون الجنائي", city: "المنصورة", submittedAt: "2025-07-15T16:45:00", documents: ["كارنيه النقابة", "بطاقة الرقم القومي"], status: "PENDING" },
  { id: "5", name: "نور أحمد", type: "LAWYER", specialization: "قانون العمل", city: "طنطا", submittedAt: "2025-07-14T11:00:00", documents: ["كارنيه النقابة", "شهادة التخرج", "بطاقة الرقم القومي"], status: "APPROVED" },
  { id: "6", name: "مكتب العدالة", type: "OFFICE", specialization: "", city: "أسيوط", submittedAt: "2025-07-13T08:30:00", documents: ["سجل تجاري"], status: "REJECTED" },
  { id: "7", name: "فاطمة علي حسني", type: "LAWYER", specialization: "التحكيم الدولي", city: "الزقازيق", submittedAt: "2025-07-12T13:10:00", documents: ["كارنيه النقابة", "شهادة خبرة دولية", "بطاقة الرقم القومي"], status: "PENDING" },
  { id: "8", name: "مكتب المستقبل", type: "OFFICE", specialization: "", city: "القاهرة", submittedAt: "2025-07-11T15:00:00", documents: ["سجل تجاري", "بطاقة ضريبية"], status: "APPROVED" },
];

const statusLabels: Record<string, string> = { PENDING: "قيد المراجعة", APPROVED: "تمت الموافقة", REJECTED: "مرفوض" };
const statusColors: Record<string, string> = { PENDING: "bg-yellow-100 text-yellow-700", APPROVED: "bg-green-100 text-green-700", REJECTED: "bg-red-100 text-red-700" };

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "منذ دقائق";
  if (hours < 24) return `منذ ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  return `منذ ${days} يوم`;
}

export default function AdminVerificationsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const filtered = verificationRequests.filter((v) => {
    const matchSearch = v.name.includes(search);
    const matchStatus = statusFilter === "ALL" || v.status === statusFilter;
    const matchType = typeFilter === "ALL" || v.type === typeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const pendingCount = verificationRequests.filter((v) => v.status === "PENDING").length;

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="admin" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">قائمة التحقق</h1>
            <p className="text-muted-foreground">مراجعة طلبات التحقق من المحامين والمكاتب</p>
          </div>
        </div>

        {pendingCount > 0 && (
          <Card className="mb-6 border-yellow-200 bg-yellow-50 dark:bg-yellow-900/10">
            <CardContent className="p-4 flex items-center gap-4">
              <AlertCircle className="w-8 h-8 text-yellow-600 shrink-0" />
              <div className="flex-1">
                <p className="font-bold text-sm text-yellow-800 dark:text-yellow-200">
                  {pendingCount} طلب تحقق بانتظار المراجعة
                </p>
                <p className="text-xs text-yellow-600 dark:text-yellow-300">
                  يرجى مراجعة الطلبات المعلقة في أقرب وقت ممكن
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
              <p className="text-xs text-muted-foreground">قيد المراجعة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-green-600">{verificationRequests.filter((v) => v.status === "APPROVED").length}</p>
              <p className="text-xs text-muted-foreground">تمت الموافقة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-red-600">{verificationRequests.filter((v) => v.status === "REJECTED").length}</p>
              <p className="text-xs text-muted-foreground">مرفوض</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="بحث بالاسم..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-10" />
              </div>
              <div className="flex gap-2">
                <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                  <option value="ALL">جميع الأنواع</option>
                  <option value="LAWYER">محامون</option>
                  <option value="OFFICE">مكاتب</option>
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                  <option value="ALL">جميع الحالات</option>
                  <option value="PENDING">قيد المراجعة</option>
                  <option value="APPROVED">تمت الموافقة</option>
                  <option value="REJECTED">مرفوض</option>
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filtered.map((item) => (
                <Card key={item.id} className={`transition-colors ${item.status === "PENDING" ? "hover:border-yellow-300" : "hover:border-muted"}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white font-bold shrink-0">
                        {item.type === "LAWYER" ? <User className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-sm">{item.name}</h3>
                          <Badge className={statusColors[item.status]}>{statusLabels[item.status]}</Badge>
                          <Badge variant="outline" className="text-[10px]">{item.type === "LAWYER" ? "محامي" : "مكتب"}</Badge>
                        </div>
                        {item.specialization && <p className="text-xs text-zameel-teal font-medium mb-1">{item.specialization} - {item.city}</p>}
                        {!item.specialization && <p className="text-xs text-muted-foreground mb-1">{item.city}</p>}
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                          <Calendar className="w-3 h-3" />
                          <span>{timeAgo(item.submittedAt)}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {item.documents.map((doc, i) => (
                            <Badge key={i} variant="secondary" className="text-[10px]">
                              <FileText className="w-3 h-3 ml-1" />
                              {doc}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      {item.status === "PENDING" && (
                        <div className="flex gap-2 shrink-0">
                          <Button size="sm" className="bg-green-500 hover:bg-green-600 text-xs h-8">
                            <CheckCircle2 className="w-3 h-3 ml-1" />
                            موافقة
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-500 border-red-200 hover:bg-red-50 text-xs h-8">
                            <XCircle className="w-3 h-3 ml-1" />
                            رفض
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <Shield className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-muted-foreground">لا توجد طلبات تحقق مطابقة</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
