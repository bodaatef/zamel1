"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import {
  Users,
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Star,
  Clock,
  Briefcase,
  FileText,
  Filter,
  UserCheck,
  UserX,
  Bookmark,
  Download,
} from "lucide-react";

const applicants = [
  {
    id: "1",
    name: "محمد السعيد أحمد",
    avatar: "م",
    title: "محامي تجاري",
    opportunity: "محامي متدرب - العقود التجارية",
    status: "SHORTLISTED",
    appliedAt: "2024-01-18",
    experience: "3 سنوات",
    rating: 4.5,
    barDegree: "قابل",
  },
  {
    id: "2",
    name: "سارة أحمد حسين",
    avatar: "س",
    title: "خريجة حقوق",
    opportunity: "محامي متدرب - العقود التجارية",
    status: "NEW",
    appliedAt: "2024-01-19",
    experience: "خبرة أكاديمية",
    rating: 0,
    barDegree: "مبزّز",
  },
  {
    id: "3",
    name: "خالد إبراهيم محمود",
    avatar: "خ",
    title: "محامي بالاستئناف",
    opportunity: "تغطية جلسات - محاكم الجيزة",
    status: "NEW",
    appliedAt: "2024-01-17",
    experience: "7 سنوات",
    rating: 4.8,
    barDegree: "ناظر",
  },
  {
    id: "4",
    name: "نورا محمد علي",
    avatar: "ن",
    title: "محامية أسرة",
    opportunity: "تغطية جلسات - محاكم الجيزة",
    status: "ACCEPTED",
    appliedAt: "2024-01-14",
    experience: "5 سنوات",
    rating: 4.2,
    barDegree: "قابل",
  },
  {
    id: "5",
    name: "عمر حسن عبدالرحمن",
    avatar: "ع",
    title: "صائغ عقود",
    opportunity: "صائغ عقود - عقارات وتشييد",
    status: "SHORTLISTED",
    appliedAt: "2024-01-16",
    experience: "4 سنوات",
    rating: 4.0,
    barDegree: "قابل",
  },
  {
    id: "6",
    name: "فاطمة الزهراء بنتي",
    avatar: "ف",
    title: "باحثة قانونية",
    opportunity: "باحث قانوني - بدوام جزئي",
    status: "REJECTED",
    appliedAt: "2024-01-12",
    experience: "2 سنوات",
    rating: 3.5,
    barDegree: "مبزّز",
  },
  {
    id: "7",
    name: "يوسف أحمد حسن",
    avatar: "ي",
    title: "محامي جنايات",
    opportunity: "صائغ عقود - عقارات وتشييد",
    status: "NEW",
    appliedAt: "2024-01-20",
    experience: "6 سنوات",
    rating: 0,
    barDegree: "ناظر",
  },
  {
    id: "8",
    name: "مريم عادل عبدالله",
    avatar: "م",
    title: "محامية تجارية",
    opportunity: "محامي متدرب - العقود التجارية",
    status: "CONTACT_REQUESTED",
    appliedAt: "2024-01-15",
    experience: "4 سنوات",
    rating: 4.6,
    barDegree: "قابل",
  },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "NEW":
      return (
        <Badge className="bg-red-500 text-white hover:bg-red-600">
          جديد
        </Badge>
      );
    case "SHORTLISTED":
      return (
        <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
          <Bookmark className="w-3 h-3 ml-1" />
          في القائمة
        </Badge>
      );
    case "ACCEPTED":
      return (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
          <CheckCircle2 className="w-3 h-3 ml-1" />
          مقبول
        </Badge>
      );
    case "REJECTED":
      return (
        <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-100">
          <XCircle className="w-3 h-3 ml-1" />
          مرفوض
        </Badge>
      );
    case "CONTACT_REQUESTED":
      return (
        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
          طلب تواصل
        </Badge>
      );
    default:
      return <Badge>{status}</Badge>;
  }
};

export default function ApplicantsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = applicants.filter((a) => {
    const matchesStatus =
      statusFilter === "all" || a.status === statusFilter;
    const matchesSearch =
      searchQuery === "" ||
      a.name.includes(searchQuery) ||
      a.opportunity.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  const newCount = applicants.filter((a) => a.status === "NEW").length;
  const shortlistedCount = applicants.filter(
    (a) => a.status === "SHORTLISTED"
  ).length;
  const acceptedCount = applicants.filter(
    (a) => a.status === "ACCEPTED"
  ).length;

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="office" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">المتقدمون</h1>
            <p className="text-muted-foreground">
              إدارة طلبات التقدم لجميع الفرص المنشورة
            </p>
          </div>
          <Button variant="outline">
            <Download className="w-4 h-4 ml-2" />
            تصدير القائمة
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{applicants.length}</p>
                  <p className="text-xs text-muted-foreground">إجمالي</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{newCount}</p>
                  <p className="text-xs text-muted-foreground">جديد</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                  <Bookmark className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{shortlistedCount}</p>
                  <p className="text-xs text-muted-foreground">في القائمة</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{acceptedCount}</p>
                  <p className="text-xs text-muted-foreground">مقبول</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="بحث بالاسم أو الفرصة..."
                  className="pr-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <Filter className="w-4 h-4 ml-2" />
                  <SelectValue placeholder="فلترة بالحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الحالات</SelectItem>
                  <SelectItem value="NEW">جديد</SelectItem>
                  <SelectItem value="SHORTLISTED">في القائمة المختصرة</SelectItem>
                  <SelectItem value="ACCEPTED">مقبول</SelectItem>
                  <SelectItem value="REJECTED">مرفوض</SelectItem>
                  <SelectItem value="CONTACT_REQUESTED">طلب تواصل</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Applicants List */}
        <div className="space-y-4">
          {filtered.length > 0 ? (
            filtered.map((applicant) => (
              <Card key={applicant.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    {/* Avatar & Info */}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white text-xl font-bold shrink-0">
                        {applicant.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-sm">
                            {applicant.name}
                          </h3>
                          {getStatusBadge(applicant.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {applicant.title} • {applicant.experience}
                        </p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-3 h-3" />
                            {applicant.opportunity}
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            {applicant.barDegree}
                          </span>
                          {applicant.rating > 0 && (
                            <span className="flex items-center gap-1 text-yellow-600">
                              <Star className="w-3 h-3" />
                              {applicant.rating}
                            </span>
                          )}
                          <span className="hidden sm:flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {applicant.appliedAt}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 sm:flex-none h-9"
                      >
                        <Eye className="w-4 h-4 ml-1" />
                        عرض الملف
                      </Button>
                      {applicant.status === "NEW" && (
                        <>
                          <Button
                            size="sm"
                            className="flex-1 sm:flex-none h-9 bg-green-500 hover:bg-green-600 text-white"
                          >
                            <Bookmark className="w-4 h-4 ml-1" />
                            إضافة للقائمة
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 w-9 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      {applicant.status === "SHORTLISTED" && (
                        <Button
                          size="sm"
                          className="flex-1 sm:flex-none h-9 bg-green-500 hover:bg-green-600 text-white"
                        >
                          <CheckCircle2 className="w-4 h-4 ml-1" />
                          قبول
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-16 text-center">
                <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="font-bold text-lg mb-2">
                  {searchQuery || statusFilter !== "all"
                    ? "لا توجد نتائج"
                    : "لا يوجد متقدمون بعد"}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {searchQuery || statusFilter !== "all"
                    ? "جرب تغيير معايير البحث أو الفلترة"
                    : "سيظهر هنا المتقدمون عند نشر إعلانات الوظائف"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
