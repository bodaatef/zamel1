"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import {
  Users,
  Building2,
  Briefcase,
  FileText,
  Shield,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Eye,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Settings,
} from "lucide-react";

// Mock data
const stats = [
  { label: "إجمالي المستخدمين", value: "15,234", change: "+12%", trend: "up", icon: Users },
  { label: "المحامون المسجلون", value: "12,456", change: "+8%", trend: "up", icon: Users },
  { label: "المكاتب المسجلة", value: "356", change: "+5%", trend: "up", icon: Building2 },
  { label: "فرص العمل النشطة", value: "487", change: "-2%", trend: "down", icon: Briefcase },
];

const pendingVerifications = [
  {
    id: "1",
    name: "محمد أحمد",
    type: "LAWYER",
    submittedAt: "منذ ساعتين",
    avatar: "م",
  },
  {
    id: "2",
    name: "سارة محمود",
    type: "LAWYER",
    submittedAt: "منذ 4 ساعات",
    avatar: "س",
  },
  {
    id: "3",
    name: "مكتب النور القانوني",
    type: "OFFICE",
    submittedAt: "منذ يوم",
    avatar: "ن",
  },
  {
    id: "4",
    name: "خالد إبراهيم",
    type: "LAWYER",
    submittedAt: "منذ يومين",
    avatar: "خ",
  },
];

const recentReports = [
  {
    id: "1",
    type: "FAKE_PROFILE",
    subject: "ملف مشبوه - معلومات غير صحيحة",
    reporter: "أحمد محمد",
    reportedBy: "محمد مجهول",
    status: "PENDING",
    createdAt: "منذ 3 ساعات",
  },
  {
    id: "2",
    type: "SPAM",
    subject: "محتوى غير لائق في الإعلان",
    reporter: "نور أحمد",
    reportedBy: "شركة x",
    status: "UNDER_REVIEW",
    createdAt: "منذ يوم",
  },
  {
    id: "3",
    type: "FRAUD",
    subject: "طلب دفع مقدم",
    reporter: "سارة علي",
    reportedBy: "مكتب y",
    status: "RESOLVED",
    createdAt: "منذ يومين",
  },
];

const platformStats = [
  { label: "المستخدمون النشطون اليوم", value: "1,234" },
  { label: "التسجيلات الجديدة (اليوم)", value: "45" },
  { label: "الطلبات المقدمة (اليوم)", value: "128" },
  { label: "معدل التحقق (متوسط)", value: "24 ساعة" },
];

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="admin" />
      
      {/* Main Content */}
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">لوحة الإدارة</h1>
            <p className="text-muted-foreground">مرحباً، مدير النظام. إليك نظرة عامة على المنصة.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 ml-1" />
              إعدادات المنصة
            </Button>
          </div>
        </div>

        {/* Platform Mode Banner */}
        <Card className="mb-6 border-green-200 bg-green-50 dark:bg-green-900/10">
          <CardContent className="p-4 flex items-center gap-4">
            <CheckCircle2 className="w-8 h-8 text-green-600 shrink-0" />
            <div className="flex-1">
              <p className="font-bold text-sm text-green-800 dark:text-green-200">
                وضع المنصة: LIVE
              </p>
              <p className="text-xs text-green-600 dark:text-green-300">
                المنصة متاحة لجميع المستخدمين. آخر تحديث: منذ 5 دقائق
              </p>
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              ✓ متصل
            </Badge>
          </CardContent>
        </Card>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <stat.icon className="w-5 h-5 text-muted-foreground" />
                  <span className={`flex items-center text-xs font-medium ${
                    stat.trend === "up" ? "text-green-600" : "text-red-600"
                  }`}>
                    {stat.trend === "up" ? (
                      <TrendingUp className="w-3 h-3 ml-0.5" />
                    ) : (
                      <TrendingDown className="w-3 h-3 ml-0.5" />
                    )}
                    {stat.change}
                  </span>
                </div>
                <p className="text-2xl font-bold text-zameel-navy">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pending Verifications */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="w-5 h-5 text-orange-500" />
                  طلبات التحقق المعلقة
                  <Badge variant="secondary" className="bg-orange-100 text-orange-700">12</Badge>
                </CardTitle>
                <a href="/dashboard/admin/verifications">
                  <Button variant="ghost" size="sm" className="text-zameel-teal">
                    عرض الكل
                    <ArrowLeft className="w-4 h-4 mr-1" />
                  </Button>
                </a>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingVerifications.slice(0, 4).map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white font-bold shrink-0">
                      {item.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.type === "LAWYER" ? "محامي" : "مكتب"} • {item.submittedAt}</p>
                    </div>
                    <Button size="sm" variant="outline" className="shrink-0 text-xs h-8">
                      مراجعة
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Reports */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  البلاغات الأخيرة
                  <Badge variant="destructive" className="text-[10px]">3 جديد</Badge>
                </CardTitle>
                <a href="/dashboard/admin/reports">
                  <Button variant="ghost" size="sm" className="text-zameel-teal">
                    عرض الكل
                  </Button>
                </a>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentReports.map((report) => (
                  <div key={report.id} className="p-3 rounded-lg border hover:border-red-200 transition-colors">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="font-medium text-sm line-clamp-1">{report.subject}</h4>
                      <Badge 
                        variant={
                          report.status === "PENDING" ? "destructive" :
                          report.status === "UNDER_REVIEW" ? "secondary" :
                          "outline"
                        }
                        className="text-[10px] shrink-0"
                      >
                        {report.status === "PENDING" ? "قيد الانتظار" :
                         report.status === "UNDER_REVIEW" ? "قيد المراجعة" : "تم الحل"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      من: {report.reporter} • ضد: {report.reportedBy}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">{report.createdAt}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Platform Stats */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Eye className="w-5 h-5 text-blue-500" />
                إحصائيات اليوم
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {platformStats.map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between py-2 border-b last:border-0">
                    <span className="text-sm text-muted-foreground">{stat.label}</span>
                    <span className="font-bold text-zameel-navy">{stat.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">إجراءات سريعة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <a href="/dashboard/admin/users" className="block p-3 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/50 transition-all">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-zameel-teal" />
                    <span className="font-medium text-sm">إدارة المستخدمين</span>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                  </div>
                </a>
                
                <a href="/dashboard/admin/opportunities" className="block p-3 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/50 transition-all">
                  <div className="flex items-center gap-3">
                    <Briefcase className="w-5 h-5 text-green-500" />
                    <span className="font-medium text-sm">مراجعة الفرص</span>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                  </div>
                </a>
                
                <a href="/dashboard/admin/settings" className="block p-3 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/50 transition-all">
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5 text-purple-500" />
                    <span className="font-medium text-sm">إعدادات المنصة</span>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                  </div>
                </a>
                
                <a href="/dashboard/admin/audit-log" className="block p-3 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/50 transition-all">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-orange-500" />
                    <span className="font-medium text-sm">سجل التدقيق</span>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                  </div>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
