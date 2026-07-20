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
  Briefcase,
  MapPin,
  Clock,
  Eye,
  ExternalLink,
  Filter,
  Calendar,
  Building2,
} from "lucide-react";

const opportunities = [
  {
    id: "1",
    title: "محامي متدرب - قسم العقود التجارية",
    officeName: "مكتب أحمد محمود وشركاه",
    location: "القاهرة، مدينة نصر",
    type: "دوام كامل",
    salary: "8,000 - 12,000 ج.م",
    postedAt: "منذ يومين",
    deadline: "30 يوليو 2026",
    status: "active",
    viewed: true,
    applied: true,
    applicationStatus: "VIEWED",
  },
  {
    id: "2",
    title: "تغطية جلسات - محاكم الجيزة",
    officeName: "شركة المستقبل القانوني",
    location: "الجيزة",
    type: "oggled",
    salary: "15,000 - 20,000 ج.م",
    postedAt: "منذ 3 أيام",
    deadline: "25 يوليو 2026",
    status: "active",
    viewed: true,
    applied: true,
    applicationStatus: "SHORTLISTED",
  },
  {
    id: "3",
    title: "باحث قانوني - بدوام جزئي",
    officeName: "مركز الدراسات القانونية",
    location: "الإسكندرية",
    type: "دوام جزئي",
    salary: "5,000 - 7,000 ج.م",
    postedAt: "منذ أسبوع",
    deadline: "20 يوليو 2026",
    status: "closed",
    viewed: true,
    applied: false,
    applicationStatus: null,
  },
  {
    id: "4",
    title: "محامي تحكيم دولي",
    officeName: "مكتب الشركاء القانونيين",
    location: "القاهرة، التجمع الخامس",
    type: "دوام كامل",
    salary: "25,000 - 35,000 ج.م",
    postedAt: "منذ 5 أيام",
    deadline: "1 أغسطس 2026",
    status: "active",
    viewed: true,
    applied: true,
    applicationStatus: "SUBMITTED",
  },
  {
    id: "5",
    title: "مستشار قانوني - شركات الناشئة",
    officeName: "هاي تك ليجال",
    location: "القاهرة، وسط البلد",
    type: "oggled",
    salary: "18,000 - 25,000 ج.م",
    postedAt: "منذ أسبوعين",
    deadline: "15 يوليو 2026",
    status: "deadline_passed",
    viewed: false,
    applied: false,
    applicationStatus: null,
  },
  {
    id: "6",
    title: "محامي أحوال شخصية",
    officeName: "مكتب د. فاطمة حسن",
    location: "الجيزة، الدقي",
    type: "دوام كامل",
    salary: "10,000 - 15,000 ج.م",
    postedAt: "منذ 4 أيام",
    deadline: "5 أغسطس 2026",
    status: "active",
    viewed: true,
    applied: false,
    applicationStatus: null,
  },
];

const statusConfig: Record<string, { label: string; className: string }> = {
  active: { label: "نشطة", className: "bg-green-100 text-green-700" },
  closed: { label: "مغلقة", className: "bg-gray-100 text-gray-700" },
  deadline_passed: { label: "انتهت المهلة", className: "bg-red-100 text-red-700" },
};

const appStatusConfig: Record<string, { label: string; className: string }> = {
  SUBMITTED: { label: "تم التقديم", className: "bg-blue-100 text-blue-700" },
  VIEWED: { label: "تمت المشاهدة", className: "bg-yellow-100 text-yellow-700" },
  SHORTLISTED: { label: "في القائمة", className: "bg-purple-100 text-purple-700" },
};

export default function LawyerOpportunitiesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = opportunities.filter((opp) => {
    const matchesSearch =
      opp.title.includes(searchQuery) ||
      opp.officeName.includes(searchQuery) ||
      opp.location.includes(searchQuery);
    const matchesStatus = statusFilter === "all" || opp.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = opportunities.filter((o) => o.status === "active").length;
  const appliedCount = opportunities.filter((o) => o.applied).length;

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="lawyer" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">فرصي</h1>
            <p className="text-muted-foreground">
              الفرص التي تفاعلتم معها ({opportunities.length})
            </p>
          </div>
          <Link href="/opportunities">
            <Button className="bg-zameel-teal hover:bg-zameel-teal/90">
              <Briefcase className="w-4 h-4 ml-2" />
              تصفح جميع الفرص
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-zameel-navy">{opportunities.length}</p>
              <p className="text-xs text-muted-foreground">إجمالي الفرص</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{activeCount}</p>
              <p className="text-xs text-muted-foreground">فرص نشطة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{appliedCount}</p>
              <p className="text-xs text-muted-foreground">تم التقديم</p>
            </CardContent>
          </Card>
        </div>

        {/* Search & Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="ابحث بالاسم أو المكتب أو الموقع..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4 ml-2" />
                فلتر
              </Button>
            </div>
            {showFilters && (
              <div className="flex gap-2 mt-3 pt-3 border-t">
                {[
                  { key: "all", label: "الكل" },
                  { key: "active", label: "نشطة" },
                  { key: "closed", label: "مغلقة" },
                  { key: "deadline_passed", label: "انتهت المهلة" },
                ].map((f) => (
                  <Button
                    key={f.key}
                    size="sm"
                    variant={statusFilter === f.key ? "default" : "outline"}
                    onClick={() => setStatusFilter(f.key)}
                    className={statusFilter === f.key ? "bg-zameel-teal" : ""}
                  >
                    {f.label}
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Opportunities List */}
        <div className="space-y-4">
          {filtered.map((opp) => {
            const statusInfo = statusConfig[opp.status];
            const appStatus = opp.applicationStatus
              ? appStatusConfig[opp.applicationStatus]
              : null;

            return (
              <Card
                key={opp.id}
                className="hover:border-zameel-teal/30 transition-colors"
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-bold text-sm">{opp.title}</h3>
                        <Badge className={statusInfo.className} variant="secondary">
                          {statusInfo.label}
                        </Badge>
                        {appStatus && (
                          <Badge className={appStatus.className}>
                            {appStatus.label}
                          </Badge>
                        )}
                        {opp.viewed && (
                          <Badge variant="outline" className="text-[10px]">
                            <Eye className="w-3 h-3 ml-1" /> تمت المشاهدة
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3 h-3" /> {opp.officeName}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {opp.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {opp.type}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> الموعد النهائي: {opp.deadline}
                        </span>
                      </div>
                      <p className="text-sm text-zameel-teal font-medium mt-2">
                        {opp.salary}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <Link href={`/opportunities/${opp.id}`}>
                        <Button size="sm" variant="outline" className="w-full">
                          <ExternalLink className="w-4 h-4 ml-1" />
                          عرض
                        </Button>
                      </Link>
                      {!opp.applied && opp.status === "active" && (
                        <Link href={`/opportunities/${opp.id}`}>
                          <Button size="sm" className="w-full bg-zameel-teal">
                            تقديم
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {filtered.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Briefcase className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="font-bold text-lg mb-2">لا توجد فرص</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {searchQuery
                    ? "لم نجد نتائج مطابقة لبحثك"
                    : "لم تتفاعل مع أي فرصة بعد"}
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
