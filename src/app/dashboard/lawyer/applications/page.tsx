"use client";

import { useState } from "react";
import Link from "next/link";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search,
  FileText,
  Clock,
  Eye,
  CheckCircle2,
  XCircle,
  Star,
  MessageSquare,
  Building2,
  Calendar,
  ExternalLink,
} from "lucide-react";

type ApplicationStatus = "SUBMITTED" | "VIEWED" | "SHORTLISTED" | "ACCEPTED" | "REJECTED";

interface Application {
  id: string;
  title: string;
  officeName: string;
  appliedAt: string;
  status: ApplicationStatus;
  message?: string;
}

const applications: Application[] = [
  {
    id: "1",
    title: "محامي متدرب - قسم العقود التجارية",
    officeName: "مكتب أحمد محمود وشركاه",
    appliedAt: "18 يوليو 2026",
    status: "VIEWED",
    message: "تمت مراجعة طلبك ونتواصل معك قريباً",
  },
  {
    id: "2",
    title: "تغطية جلسات - محاكم الجيزة",
    officeName: "شركة المستقبل القانوني",
    appliedAt: "16 يوليو 2026",
    status: "SHORTLISTED",
    message: "تم اختيارك في القائمة المختصرة. يرجى التفرغ لمقابلة يوم الأحد",
  },
  {
    id: "3",
    title: "محامي تحكيم دولي",
    officeName: "مكتب الشركاء القانونيين",
    appliedAt: "15 يوليو 2026",
    status: "SUBMITTED",
  },
  {
    id: "4",
    title: "باحث قانوني - القوانين التجارية",
    officeName: "مركز الدراسات القانونية",
    appliedAt: "10 يوليو 2026",
    status: "REJECTED",
    message: "نأسف لم نتمكن من قبول طلبك في هذه المرة",
  },
  {
    id: "5",
    title: "مساعد محامي - قسم الأحوال الشخصية",
    officeName: "مكتب د. فاطمة حسن",
    appliedAt: "8 يوليو 2026",
    status: "ACCEPTED",
    message: "تم قبولك! يرجى التواصل لتحديد موعد بداية العمل",
  },
  {
    id: "6",
    title: "مستشار قانوني - الشركات الناشئة",
    officeName: "هاي تك ليجال",
    appliedAt: "5 يوليو 2026",
    status: "SUBMITTED",
  },
  {
    id: "7",
    title: "محامي جزائي",
    officeName: "مكتب العدالة",
    appliedAt: "1 يوليو 2026",
    status: "VIEWED",
  },
];

const statusConfig: Record<ApplicationStatus, { label: string; icon: React.ReactNode; className: string }> = {
  SUBMITTED: {
    label: "تم التقديم",
    icon: <Clock className="w-3.5 h-3.5" />,
    className: "bg-blue-100 text-blue-700",
  },
  VIEWED: {
    label: "تمت المشاهدة",
    icon: <Eye className="w-3.5 h-3.5" />,
    className: "bg-yellow-100 text-yellow-700",
  },
  SHORTLISTED: {
    label: "في القائمة المختصرة",
    icon: <Star className="w-3.5 h-3.5" />,
    className: "bg-purple-100 text-purple-700",
  },
  ACCEPTED: {
    label: "مقبول",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    className: "bg-green-100 text-green-700",
  },
  REJECTED: {
    label: "مرفوض",
    icon: <XCircle className="w-3.5 h-3.5" />,
    className: "bg-red-100 text-red-700",
  },
};

const tabs: { key: string; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "SUBMITTED", label: "تم التقديم" },
  { key: "VIEWED", label: "تمت المشاهدة" },
  { key: "SHORTLISTED", label: "القائمة المختصرة" },
  { key: "ACCEPTED", label: "مقبول" },
  { key: "REJECTED", label: "مرفوض" },
];

export default function LawyerApplicationsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = applications.filter((app) => {
    const matchesTab = activeTab === "all" || app.status === activeTab;
    const matchesSearch =
      app.title.includes(searchQuery) || app.officeName.includes(searchQuery);
    return matchesTab && matchesSearch;
  });

  const counts = {
    all: applications.length,
    SUBMITTED: applications.filter((a) => a.status === "SUBMITTED").length,
    VIEWED: applications.filter((a) => a.status === "VIEWED").length,
    SHORTLISTED: applications.filter((a) => a.status === "SHORTLISTED").length,
    ACCEPTED: applications.filter((a) => a.status === "ACCEPTED").length,
    REJECTED: applications.filter((a) => a.status === "REJECTED").length,
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="lawyer" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-zameel-navy">طلباتي</h1>
          <p className="text-muted-foreground">
            جميع طلبات التوظيف التي قدمتها ({applications.length})
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {Object.entries(statusConfig).map(([key, config]) => (
            <Card
              key={key}
              className={`cursor-pointer transition-colors hover:border-zameel-teal/30 ${
                activeTab === key ? "border-zameel-teal" : ""
              }`}
              onClick={() => setActiveTab(key)}
            >
              <CardContent className="p-3 text-center">
                <div className="flex justify-center mb-1">{config.icon}</div>
                <p className="text-xl font-bold">{counts[key as ApplicationStatus]}</p>
                <p className="text-[10px] text-muted-foreground">{config.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="ابحث في طلباتك..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {tabs.map((tab) => (
            <Button
              key={tab.key}
              size="sm"
              variant={activeTab === tab.key ? "default" : "outline"}
              className={`whitespace-nowrap shrink-0 ${
                activeTab === tab.key ? "bg-zameel-teal" : ""
              }`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
              <Badge
                variant="secondary"
                className="mr-2 text-[10px] px-1.5"
              >
                {counts[tab.key as keyof typeof counts]}
              </Badge>
            </Button>
          ))}
        </div>

        {/* Applications List */}
        <div className="space-y-3">
          {filtered.map((app) => {
            const config = statusConfig[app.status];
            return (
              <Card
                key={app.id}
                className="hover:border-zameel-teal/30 transition-colors"
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-bold text-sm">{app.title}</h3>
                        <Badge className={config.className}>
                          {config.icon}
                          <span className="mr-1">{config.label}</span>
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3" /> {app.officeName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {app.appliedAt}
                        </span>
                      </div>
                      {app.message && (
                        <div className="mt-3 p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground">
                          <MessageSquare className="w-3 h-3 inline ml-1" />
                          {app.message}
                        </div>
                      )}
                    </div>
                    <Link href={`/opportunities/${app.id}`}>
                      <Button size="sm" variant="outline" className="shrink-0">
                        <ExternalLink className="w-4 h-4 ml-1" />
                        عرض
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {filtered.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="font-bold text-lg mb-2">لا توجد طلبات</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {searchQuery
                    ? "لم نجد نتائج مطابقة لبحثك"
                    : "لم تقدم على أي فرصة في هذا التصنيف"}
                </p>
                <Link href="/opportunities">
                  <Button className="bg-zameel-teal">تصفح الفرص المتاحة</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
