"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  AlertTriangle,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Flag,
  User,
  MessageSquare,
  Shield,
  Calendar,
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
} from "lucide-react";

const reports = [
  { id: "1", type: "FAKE_PROFILE", subject: "ملف مشبوه - معلومات غير صحيحة", reporter: "أحمد محمد", reportedUser: "حساب مجهول", reason: "معلومات شخصية غير صحيحة في الملف الشخصي، الاسم والشهادات مزيفة", status: "PENDING", createdAt: "2025-07-18T10:00:00", priority: "HIGH" },
  { id: "2", type: "SPAM", subject: "محتوى إعلاني غير لائق", reporter: "نور أحمد", reportedUser: "مكتب xyz", reason: "نشر إعلانات تجارية متكررة لا علاقة لها بالقانون", status: "PENDING", createdAt: "2025-07-17T14:30:00", priority: "MEDIUM" },
  { id: "3", type: "FRAUD", subject: "طلب دفع مقدم مشبوه", reporter: "سارة علي", reportedUser: "مكتب y", reason: "صاحب المكتب يطلب دفع مقدم قبل تقديم أي خدمة قانونية", status: "REVIEWED", createdAt: "2025-07-16T09:15:00", priority: "HIGH" },
  { id: "4", type: "HARASSMENT", subject: "رسائل مزعجة ومهينة", reporter: "فاطمة حسن", reportedUser: "محامي z", reason: "إرسال رسائل تهديد وسخرية عبر رسالة التواصل الخاصة", status: "PENDING", createdAt: "2025-07-15T16:45:00", priority: "HIGH" },
  { id: "5", type: "FAKE_PROFILE", subject: "حساب مزيف ينتحل صفة مكتب", reporter: "خالد إبراهيم", reportedUser: "مكتب وهمي", reason: "حساب ينتحل صفة مكتب قانوني معروف بدون صلاحية", status: "RESOLVED", createdAt: "2025-07-14T11:00:00", priority: "MEDIUM" },
  { id: "6", type: "INAPPROPRIATE_CONTENT", subject: "محتوى مخالف للنظام", reporter: "عمر سعيد", reportedUser: "محامي a", reason: "نشر معلومات قانونية خاطئة قد تتسبب في أضرار للعملاء", status: "PENDING", createdAt: "2025-07-13T08:30:00", priority: "LOW" },
  { id: "7", type: "SPAM", subject: "إعلانات تكرارية", reporter: "ليلى مصطفى", reportedUser: "حساب b", reason: "نشر نفس الإعلان عشرات المرات في أقسام مختلفة", status: "RESOLVED", createdAt: "2025-07-12T13:20:00", priority: "LOW" },
  { id: "8", type: "FRAUD", subject: "احتيال مالي", reporter: "ياسر أحمد", reportedUser: "مكتب c", reason: "تقديم شهادات مزيفة والحصول على أموال من المتقدمين", status: "REVIEWED", createdAt: "2025-07-11T15:00:00", priority: "HIGH" },
];

const typeLabels: Record<string, string> = { FAKE_PROFILE: "ملف مزيف", SPAM: "رسائل غير مرغوبة", FRAUD: "احتيال", HARASSMENT: "تحرش", INAPPROPRIATE_CONTENT: "محتوى غير لائق" };
const typeColors: Record<string, string> = { FAKE_PROFILE: "bg-red-100 text-red-700", SPAM: "bg-orange-100 text-orange-700", FRAUD: "bg-red-100 text-red-700", HARASSMENT: "bg-purple-100 text-purple-700", INAPPROPRIATE_CONTENT: "bg-yellow-100 text-yellow-700" };
const statusLabels: Record<string, string> = { PENDING: "قيد الانتظار", REVIEWED: "قيد المراجعة", RESOLVED: "تم الحل" };
const statusColors2: Record<string, string> = { PENDING: "bg-yellow-100 text-yellow-700", REVIEWED: "bg-blue-100 text-blue-700", RESOLVED: "bg-green-100 text-green-700" };
const priorityLabels: Record<string, string> = { HIGH: "عالي", MEDIUM: "متوسط", LOW: "منخفض" };
const priorityColors: Record<string, string> = { HIGH: "text-red-600", MEDIUM: "text-yellow-600", LOW: "text-gray-500" };

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return "منذ دقائق";
  if (hours < 24) return `منذ ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  return `منذ ${days} يوم`;
}

export default function AdminReportsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = reports.filter((r) => {
    const matchSearch = r.subject.includes(search) || r.reporter.includes(search);
    const matchStatus = statusFilter === "ALL" || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const pendingCount = reports.filter((r) => r.status === "PENDING").length;

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="admin" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">البلاغات</h1>
            <p className="text-muted-foreground">إدارة البلاغات المرسلة من المستخدمين</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
              <p className="text-xs text-muted-foreground">قيد الانتظار</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-blue-600">{reports.filter((r) => r.status === "REVIEWED").length}</p>
              <p className="text-xs text-muted-foreground">قيد المراجعة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-green-600">{reports.filter((r) => r.status === "RESOLVED").length}</p>
              <p className="text-xs text-muted-foreground">تم الحل</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="بحث في البلاغات..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-10" />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                <option value="ALL">جميع الحالات</option>
                <option value="PENDING">قيد الانتظار</option>
                <option value="REVIEWED">قيد المراجعة</option>
                <option value="RESOLVED">تم الحل</option>
              </select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filtered.map((report) => (
                <Card key={report.id} className={`transition-colors ${report.status === "PENDING" ? "hover:border-red-200" : ""}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="font-bold text-sm">{report.subject}</h3>
                          <Badge className={typeColors[report.type]}>{typeLabels[report.type]}</Badge>
                          <Badge className={statusColors2[report.status]}>{statusLabels[report.status]}</Badge>
                          <span className={`text-xs font-medium ${priorityColors[report.priority]}`}>
                            {priorityLabels[report.priority]}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{report.reason}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><User className="w-3 h-3" />المبلّغ: {report.reporter}</span>
                          <span className="flex items-center gap-1"><Flag className="w-3 h-3" />ضد: {report.reportedUser}</span>
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{timeAgo(report.createdAt)}</span>
                        </div>
                      </div>
                      {report.status === "PENDING" && (
                        <div className="flex gap-2 shrink-0">
                          <Button size="sm" className="text-xs h-8 bg-green-500 hover:bg-green-600">
                            <CheckCircle2 className="w-3 h-3 ml-1" />
                            مراجعة
                          </Button>
                          <Button size="sm" variant="outline" className="text-xs h-8 text-red-500 border-red-200 hover:bg-red-50">
                            <XCircle className="w-3 h-3 ml-1" />
                            تجاهل
                          </Button>
                        </div>
                      )}
                      {report.status === "REVIEWED" && (
                        <Button size="sm" variant="outline" className="text-xs h-8 shrink-0">
                          <CheckCircle2 className="w-3 h-3 ml-1" />
                          حل
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-muted-foreground">لا توجد بلاغات مطابقة</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
