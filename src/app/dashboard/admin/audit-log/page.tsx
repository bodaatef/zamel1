"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  FileText,
  Search,
  User,
  Settings,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
  Globe,
  Monitor,
  LogIn,
  LogOut,
  Edit,
  Trash2,
  Plus,
  Eye,
  Ban,
  Key,
} from "lucide-react";

const auditEvents = [
  { id: "1", timestamp: "2025-07-18T14:30:00", actor: "مدير النظام", actorEmail: "admin@zameel.com", action: "USER_SUSPENDED", details: "تعليق حساب المستخدم: ياسر محمد - سبب: انتهاك الشروط", ip: "192.168.1.100", category: "ADMIN" },
  { id: "2", timestamp: "2025-07-18T13:15:00", actor: "نور أحمد", actorEmail: "nour@email.com", action: "PROFILE_UPDATED", details: "تحديث الملف الشخصي - إضافة خبرة في التحكيم الدولي", ip: "10.0.0.45", category: "USER" },
  { id: "3", timestamp: "2025-07-18T12:00:00", actor: "النظام", actorEmail: "system", action: "VERIFICATION_APPROVED", details: "الموافقة على تحقق المحامي: أحمد محمد علي", ip: "—", category: "SYSTEM" },
  { id: "4", timestamp: "2025-07-18T11:30:00", actor: "مدير النظام", actorEmail: "admin@zameel.com", action: "PLATFORM_SETTINGS_CHANGED", details: "تغيير وضع المنصة من CLOSED_BETA إلى LIVE", ip: "192.168.1.100", category: "ADMIN" },
  { id: "5", timestamp: "2025-07-18T10:45:00", actor: "سارة محمود", actorEmail: "sara@email.com", action: "OPPORTUNITY_CREATED", details: "نشر فرصة جديدة: محامي متدرب - قسم العقود", ip: "172.16.0.22", category: "USER" },
  { id: "6", timestamp: "2025-07-18T09:20:00", actor: "النظام", actorEmail: "system", action: "REPORT_RESOLVED", details: "حل البلاغ #5: حساب مزيف ينتحل صفة مكتب", ip: "—", category: "SYSTEM" },
  { id: "7", timestamp: "2025-07-18T08:00:00", actor: "مدير النظام", actorEmail: "admin@zameel.com", action: "SUBSCRIPTION_MANAGED", details: "تغيير خطة مكتب النور القانوني من BASIC إلى PRO", ip: "192.168.1.100", category: "ADMIN" },
  { id: "8", timestamp: "2025-07-17T22:30:00", actor: "خالد إبراهيم", actorEmail: "khaled@email.com", action: "APPLICATION_SUBMITTED", details: "تقديم طلب على فرصة: محامي استئناف - محاكم الجيزة", ip: "10.0.0.78", category: "USER" },
  { id: "9", timestamp: "2025-07-17T20:15:00", actor: "النظام", actorEmail: "system", action: "BACKUP_COMPLETED", details: "نسخ احتياطي تلقائي لقاعدة البيانات - 45.2 GB", ip: "—", category: "SYSTEM" },
  { id: "10", timestamp: "2025-07-17T18:00:00", actor: "مدير النظام", actorEmail: "admin@zameel.com", action: "REPORT_REVIEWED", details: "مراجعة البلاغ #3: طلب دفع مقدم مشبوه - تم حظر المكتب", ip: "192.168.1.100", category: "ADMIN" },
  { id: "11", timestamp: "2025-07-17T16:45:00", actor: "فاطمة علي", actorEmail: "fatma@email.com", action: "VERIFICATION_SUBMITTED", details: "إرسال طلب تحقق - رفع كارنيه النقابة وشهادة التخرج", ip: "172.16.0.55", category: "USER" },
  { id: "12", timestamp: "2025-07-17T14:30:00", actor: "النظام", actorEmail: "system", action: "MAINTENANCE_MODE_TOGGLED", details: "تفعيل وضع الصيانة المجدول لمدة 30 دقيقة", ip: "—", category: "SYSTEM" },
];

const actionLabels: Record<string, string> = {
  USER_SUSPENDED: "تعليق مستخدم",
  PROFILE_UPDATED: "تحديث ملف",
  VERIFICATION_APPROVED: "التحقق تمت الموافقة",
  PLATFORM_SETTINGS_CHANGED: "تغيير إعدادات المنصة",
  OPPORTUNITY_CREATED: "إنشاء فرصة",
  REPORT_RESOLVED: "حل البلاغ",
  SUBSCRIPTION_MANAGED: "إدارة الاشتراك",
  APPLICATION_SUBMITTED: "تقديم طلب",
  BACKUP_COMPLETED: "نسخ احتياطي",
  REPORT_REVIEWED: "مراجعة البلاغ",
  VERIFICATION_SUBMITTED: "إرسال طلب تحقق",
  MAINTENANCE_MODE_TOGGLED: "تبديل وضع الصيانة",
};

const categoryLabels: Record<string, string> = { ADMIN: "إدارة", USER: "مستخدم", SYSTEM: "نظام" };
const categoryColors: Record<string, string> = { ADMIN: "bg-red-100 text-red-700", USER: "bg-blue-100 text-blue-700", SYSTEM: "bg-gray-100 text-gray-600" };

const categoryIcons: Record<string, any> = { ADMIN: Settings, USER: User, SYSTEM: Monitor };

function formatTime(dateStr: string) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("ar-EG", { year: "numeric", month: "short", day: "numeric" }) + " " + d.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return dateStr;
  }
}

export default function AdminAuditLogPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const filtered = auditEvents.filter((e) => {
    const matchSearch = e.details.includes(search) || e.actor.includes(search) || actionLabels[e.action]?.includes(search);
    const matchCategory = categoryFilter === "ALL" || e.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="admin" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">سجل التدقيق</h1>
            <p className="text-muted-foreground">سجل جميع الأحداث والإجراءات في المنصة</p>
          </div>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 ml-1" />
            تصدير السجل
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-zameel-navy">{auditEvents.length}</p>
              <p className="text-xs text-muted-foreground">إجمالي الأحداث</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-red-600">{auditEvents.filter((e) => e.category === "ADMIN").length}</p>
              <p className="text-xs text-muted-foreground">إجراءات المدير</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-blue-600">{auditEvents.filter((e) => e.category === "USER").length}</p>
              <p className="text-xs text-muted-foreground">إجراءات المستخدمين</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="بحث في السجل..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-10" />
              </div>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                <option value="ALL">جميع الفئات</option>
                <option value="ADMIN">إجراءات المدير</option>
                <option value="USER">إجراءات المستخدمين</option>
                <option value="SYSTEM">أحداث النظام</option>
              </select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-right text-muted-foreground">
                    <th className="pb-3 font-medium">التاريخ والوقت</th>
                    <th className="pb-3 font-medium">الفاعل</th>
                    <th className="pb-3 font-medium">الفئة</th>
                    <th className="pb-3 font-medium">الإجراء</th>
                    <th className="pb-3 font-medium">التفاصيل</th>
                    <th className="pb-3 font-medium">عنوان IP</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((event) => {
                    const CatIcon = categoryIcons[event.category] || FileText;
                    return (
                      <tr key={event.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                        <td className="py-3 whitespace-nowrap">
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {formatTime(event.timestamp)}
                          </span>
                        </td>
                        <td className="py-3">
                          <div>
                            <p className="font-medium text-xs">{event.actor}</p>
                            <p className="text-[10px] text-muted-foreground">{event.actorEmail}</p>
                          </div>
                        </td>
                        <td className="py-3">
                          <Badge className={`${categoryColors[event.category]} text-[10px]`}>{categoryLabels[event.category]}</Badge>
                        </td>
                        <td className="py-3">
                          <span className="flex items-center gap-1 text-xs font-medium">
                            <CatIcon className="w-3 h-3" />
                            {actionLabels[event.action] || event.action}
                          </span>
                        </td>
                        <td className="py-3">
                          <p className="text-xs text-muted-foreground max-w-xs truncate">{event.details}</p>
                        </td>
                        <td className="py-3">
                          <span className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                            <Globe className="w-3 h-3" />
                            {event.ip}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-muted-foreground">لا توجد نتائج مطابقة</p>
              </div>
            )}
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <p className="text-sm text-muted-foreground">عرض 1-{filtered.length} من {auditEvents.length}</p>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" disabled><ChevronRight className="w-4 h-4" /></Button>
                <Button variant="outline" size="sm" className="bg-zameel-teal text-white">1</Button>
                <Button variant="outline" size="sm"><ChevronLeft className="w-4 h-4" /></Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
