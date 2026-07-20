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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import {
  Briefcase,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Users,
  Clock,
  MoreHorizontal,
  Filter,
  AlertCircle,
  XCircle,
  CheckCircle2,
  Archive,
} from "lucide-react";

const opportunities = [
  {
    id: "1",
    title: "محامي متدرب - قسم العقود التجارية",
    type: "FULL_TIME_JOB",
    status: "ACTIVE",
    applicantsCount: 18,
    newApplications: 5,
    postedAt: "2024-01-15",
    deadline: "2024-02-15",
    views: 456,
  },
  {
    id: "2",
    title: "تغطية جلسات - محاكم الجيزة",
    type: "COURT_COVERAGE",
    status: "ACTIVE",
    applicantsCount: 12,
    newApplications: 3,
    postedAt: "2024-01-12",
    deadline: "2024-02-01",
    views: 312,
  },
  {
    id: "3",
    title: "صائغ عقود - عقارات وتشييد",
    type: "FULL_TIME_JOB",
    status: "ACTIVE",
    applicantsCount: 8,
    newApplications: 2,
    postedAt: "2024-01-10",
    deadline: "2024-02-10",
    views: 234,
  },
  {
    id: "4",
    title: "باحث قانوني - بدوام جزئي",
    type: "PART_TIME",
    status: "ACTIVE",
    applicantsCount: 10,
    newApplications: 0,
    postedAt: "2024-01-08",
    deadline: "2024-01-30",
    views: 189,
  },
  {
    id: "5",
    title: "محامي تحكيم دولي",
    type: "FULL_TIME_JOB",
    status: "DRAFT",
    applicantsCount: 0,
    newApplications: 0,
    postedAt: "",
    deadline: "2024-03-01",
    views: 0,
  },
  {
    id: "6",
    title: "مساعد قانوني - قسم التنفيذ",
    type: "INTERNSHIP",
    status: "CLOSED",
    applicantsCount: 24,
    newApplications: 0,
    postedAt: "2023-12-01",
    deadline: "2024-01-01",
    views: 678,
  },
  {
    id: "7",
    title: "محامي جنايات بالاستئناف",
    type: "FULL_TIME_JOB",
    status: "CLOSED",
    applicantsCount: 31,
    newApplications: 0,
    postedAt: "2023-11-15",
    deadline: "2023-12-15",
    views: 890,
  },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "ACTIVE":
      return (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
          <CheckCircle2 className="w-3 h-3 ml-1" />
          نشط
        </Badge>
      );
    case "DRAFT":
      return (
        <Badge variant="secondary" className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
          <Edit className="w-3 h-3 ml-1" />
          مسودة
        </Badge>
      );
    case "CLOSED":
      return (
        <Badge variant="secondary" className="bg-red-100 text-red-700 hover:bg-red-100">
          <XCircle className="w-3 h-3 ml-1" />
          مغلق
        </Badge>
      );
    default:
      return <Badge>{status}</Badge>;
  }
};

const getTypeLabel = (type: string) => {
  switch (type) {
    case "FULL_TIME_JOB":
      return "دوام كامل";
    case "PART_TIME":
      return "دوام جزئي";
    case "INTERNSHIP":
      return "تدريب";
    case "COURT_COVERAGE":
      return "تغطية جلسات";
    default:
      return type;
  }
};

export default function OpportunitiesPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = opportunities.filter((opp) => {
    const matchesStatus = statusFilter === "all" || opp.status === statusFilter;
    const matchesSearch =
      searchQuery === "" || opp.title.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  const activeCount = opportunities.filter((o) => o.status === "ACTIVE").length;
  const draftCount = opportunities.filter((o) => o.status === "DRAFT").length;
  const closedCount = opportunities.filter((o) => o.status === "CLOSED").length;

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="office" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">إعلاناتي</h1>
            <p className="text-muted-foreground">
              إدارة جميع إعلانات الفرص المنشورة
            </p>
          </div>
          <Link href="/dashboard/office/opportunities/new">
            <Button className="bg-zameel-teal hover:bg-zameel-teal/90">
              <Plus className="w-4 h-4 ml-2" />
              نشر فرصة جديدة
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-zameel-navy">
                {opportunities.length}
              </p>
              <p className="text-xs text-muted-foreground">إجمالي الإعلانات</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-green-600">{activeCount}</p>
              <p className="text-xs text-muted-foreground">نشطة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-yellow-600">{draftCount}</p>
              <p className="text-xs text-muted-foreground">مسودات</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-red-600">{closedCount}</p>
              <p className="text-xs text-muted-foreground">مغلقة</p>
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
                  placeholder="بحث في الإعلانات..."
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
                  <SelectItem value="ACTIVE">نشط</SelectItem>
                  <SelectItem value="DRAFT">مسودة</SelectItem>
                  <SelectItem value="CLOSED">مغلق</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Opportunities Table */}
        <Card>
          <CardContent className="p-0">
            {filtered.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">العنوان</TableHead>
                    <TableHead className="text-right">النوع</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right hidden md:table-cell">
                      المتقدمون
                    </TableHead>
                    <TableHead className="text-right hidden lg:table-cell">
                      تاريخ النشر
                    </TableHead>
                    <TableHead className="text-right hidden lg:table-cell">
                      الموعد النهائي
                    </TableHead>
                    <TableHead className="text-right">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((opp) => (
                    <TableRow key={opp.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-zameel-teal/10 flex items-center justify-center shrink-0">
                            <Briefcase className="w-5 h-5 text-zameel-teal" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-sm line-clamp-1">
                              {opp.title}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {opp.views} مشاهدة
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {getTypeLabel(opp.type)}
                        </Badge>
                      </TableCell>
                      <TableCell>{getStatusBadge(opp.status)}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{opp.applicantsCount}</span>
                          {opp.newApplications > 0 && (
                            <Badge
                              variant="destructive"
                              className="text-[10px] px-1 py-0 mr-1"
                            >
                              +{opp.newApplications}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {opp.postedAt || "—"}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                        {opp.deadline}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Link href={`/opportunities/${opp.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Link href={`/dashboard/office/opportunities/new?edit=${opp.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </Link>
                          {opp.status === "ACTIVE" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-16">
                <Briefcase className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="font-bold text-lg mb-2">
                  {searchQuery || statusFilter !== "all"
                    ? "لا توجد نتائج"
                    : "لا توجد إعلانات بعد"}
                </h3>
                <p className="text-muted-foreground text-sm mb-4">
                  {searchQuery || statusFilter !== "all"
                    ? "جرب تغيير معايير البحث أو الفلترة"
                    : "ابدأ بنشر أول فرصة عمل لجذب أفضل المحامين"}
                </p>
                {!searchQuery && statusFilter === "all" && (
                  <Link href="/dashboard/office/opportunities/new">
                    <Button className="bg-zameel-teal">
                      <Plus className="w-4 h-4 ml-2" />
                      نشر فرصة جديدة
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
