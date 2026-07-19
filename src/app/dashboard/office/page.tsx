"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import {
  Building2,
  Briefcase,
  Users,
  Eye,
  TrendingUp,
  Plus,
  ArrowLeft,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Star,
} from "lucide-react";

// Mock data
const stats = [
  { label: "إعلانات نشطة", value: "4", icon: Briefcase, color: "text-green-600", bgColor: "bg-green-100" },
  { label: "إجمالي المتقدمين", value: "48", icon: Users, color: "text-blue-600", bgColor: "bg-blue-100" },
  { label: "مشاهدات الإعلانات", value: "1,234", icon: Eye, color: "text-purple-600", bgColor: "bg-purple-100" },
  { label: "معدل الاستجابة", value: "89%", icon: TrendingUp, color: "text-orange-600", bgColor: "bg-orange-100" },
];

const activeOpportunities = [
  {
    id: "1",
    title: "محامي متدرب - قسم العقود التجارية",
    type: "FULL_TIME_JOB",
    applicationsCount: 18,
    newApplications: 5,
    postedAt: "منذ يومين",
    status: "ACTIVE",
  },
  {
    id: "2",
    title: "تغطية جلسات - محاكم الجيزة",
    type: "COURT_COVERAGE",
    applicationsCount: 12,
    newApplications: 3,
    postedAt: "منذ 3 أيام",
    status: "ACTIVE",
  },
  {
    id: "3",
    title: "صائغ عقود - عقارات وتشييد",
    type: "FULL_TIME_JOB",
    applicationsCount: 8,
    newApplications: 2,
    postedAt: "منذ أسبوع",
    status: "ACTIVE",
  },
];

const recentApplicants = [
  {
    id: "1",
    name: "محمد السعيد",
    title: "محامي تجاري",
    opportunity: "محامي متدرب - العقود",
    status: "SHORTLISTED",
    appliedAt: "منذ ساعتين",
    avatar: "م",
  },
  {
    id: "2",
    name: "سارة أحمد",
    title: "خريجة حقوق",
    opportunity: "تغطية جلسات",
    status: "NEW",
    appliedAt: "منذ 4 ساعات",
    avatar: "س",
  },
  {
    id: "3",
    name: "خالد إبراهيم",
    title: "محامي بالاستئناف",
    opportunity: "صائغ عقود",
    status: "NEW",
    appliedAt: "منذ يوم",
    avatar: "خ",
  },
];

const subscriptionInfo = {
  plan: "الاحترافي",
  status: "ACTIVE",
  usedSlots: 4,
  totalSlots: 5,
  renewDate: "2024-03-15",
};

export default function OfficeDashboardPage() {
  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="office" />
      
      {/* Main Content */}
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">لوحة تحكم المكتب</h1>
            <p className="text-muted-foreground">مرحباً بك في مكتب الأفاق القانونية</p>
          </div>
          <Link href="/dashboard/office/opportunities/new">
            <Button className="bg-zameel-teal hover:bg-zameel-teal/90">
              <Plus className="w-4 h-4 ml-2" />
              نشر فرصة جديدة
            </Button>
          </Link>
        </div>

        {/* Subscription Banner */}
        <Card className="mb-6 border-zameel-gold/30 bg-gradient-to-r from-zameel-gold/5 to-transparent">
          <CardContent className="p-4 flex items-center gap-4">
            <Star className="w-10 h-10 text-zameel-gold shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-sm">خطتك الحالية: {subscriptionInfo.plan}</span>
                <Badge variant="secondary" className="bg-green-100 text-green-700">{subscriptionInfo.status}</Badge>
              </div>
              <Progress 
                value={(subscriptionInfo.usedSlots / subscriptionInfo.totalSlots) * 100} 
                className="h-2 max-w-[200px]"
              />
              <p className="text-xs text-muted-foreground mt-1">
                استخدمت {subscriptionInfo.usedSlots} من {subscriptionInfo.totalSlots} إعلانات • التجديد: {subscriptionInfo.renewDate}
              </p>
            </div>
            <Link href="/dashboard/office/subscription">
              <Button size="sm" variant="outline" className="shrink-0">ترقية</Button>
            </Link>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center mb-3`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <p className="text-2xl font-bold text-zameel-navy">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Opportunities */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">الإعلانات النشطة</CardTitle>
                <Link href="/dashboard/office/opportunities">
                  <Button variant="ghost" size="sm" className="text-zameel-teal">
                    عرض الكل
                    <ArrowLeft className="w-4 h-4 mr-1" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeOpportunities.map((opp) => (
                  <Link
                    key={opp.id}
                    href={`/opportunities/${opp.id}`}
                    className="block p-3 rounded-lg border hover:border-zameel-teal/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="font-medium text-sm line-clamp-1">{opp.title}</h4>
                      <Badge variant="secondary" className="shrink-0 text-xs">
                        {opp.type === "FULL_TIME_JOB" ? "دوام كامل" : "تغطية جلسات"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {opp.applicationsCount} متقدم
                        {opp.newApplications > 0 && (
                          <Badge variant="destructive" className="text-[10px] px-1 py-0 ml-1">
                            +{opp.newApplications} جديد
                          </Badge>
                        )}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {opp.postedAt}
                      </span>
                    </div>
                  </Link>
                ))}
                
                {activeOpportunities.length === 0 && (
                  <div className="text-center py-8">
                    <Briefcase className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <p className="text-muted-foreground text-sm">لا توجد إعلانات نشطة</p>
                    <Link href="/dashboard/office/opportunities/new">
                      <Button size="sm" className="mt-3 bg-zameel-teal">
                        نشر أول فرصة
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Applicants */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">آخر المتقدمين</CardTitle>
                <Link href="/dashboard/office/applicants">
                  <Button variant="ghost" size="sm" className="text-zameel-teal">
                    عرض الكل
                    <ArrowLeft className="w-4 h-4 mr-1" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentApplicants.map((applicant) => (
                  <div key={applicant.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white font-bold shrink-0">
                      {applicant.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-sm">{applicant.name}</h4>
                        <Badge 
                          variant={applicant.status === "NEW" ? "default" : "secondary"}
                          className={applicant.status === "NEW" ? "bg-red-500 text-white text-[10px]" : "text-[10px]"}
                        >
                          {applicant.status === "NEW" ? "جديد" : "في القائمة المختصرة"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{applicant.title}</p>
                      <p className="text-xs text-zameel-teal mt-0.5">{applicant.opportunity}</p>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">{applicant.appliedAt}</span>
                  </div>
                ))}
                
                {recentApplicants.length === 0 && (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <p className="text-muted-foreground text-sm">لا يوجد متقدمون بعد</p>
                  </div>
                )}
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
                <Link href="/dashboard/office/opportunities/new" className="block p-3 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/50 transition-all">
                  <div className="flex items-center gap-3">
                    <Plus className="w-5 h-5 text-zameel-teal" />
                    <div>
                      <p className="font-medium text-sm">نشر فرصة جديدة</p>
                      <p className="text-xs text-muted-foreground">أضف إعلان وظيفة في دقائق</p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                  </div>
                </Link>
                
                <Link href="/dashboard/office/candidates" className="block p-3 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/50 transition-all">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="font-medium text-sm">البحث عن مرشحين</p>
                      <p className="text-xs text-muted-foreground">تصفح قاعدة بيانات المحامين</p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                  </div>
                </Link>
                
                <Link href="/dashboard/office/team" className="block p-3 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/50 transition-all">
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-purple-500" />
                    <div>
                      <p className="font-medium text-sm">إدارة الفريق</p>
                      <p className="text-xs text-muted-foreground">أضف أعضاء جدد للفريق</p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                  </div>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Performance Tips */}
          <Card className="bg-gradient-to-br from-zameel-navy to-zameel-teal text-white">
            <CardContent className="p-5">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                نصائح لتحسين أداءك
              </h3>
              <ul className="space-y-2 text-sm text-white/80">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-zameel-gold" />
                  أضف وصفاً تفصيلياً للوظيفة لجذب مرشحين أفضل
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-zameel-gold" />
                  راجع الطلبات خلال 48 ساعة لزيادة معدل الاستجابة
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-zameel-gold" />
                  حدد الراتب بوضوح لتقليل الطلبات غير المناسبة
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
