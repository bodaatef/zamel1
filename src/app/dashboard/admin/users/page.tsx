"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Users,
  Search,
  Eye,
  Ban,
  CheckCircle2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  MoreHorizontal,
  UserCheck,
  UserX,
  Mail,
} from "lucide-react";

const users = [
  { id: "1", name: "أحمد محمد علي", email: "ahmed@email.com", role: "LAWYER", status: "ACTIVE", joinedAt: "2025-01-15", verified: true, applications: 12 },
  { id: "2", name: "سارة محمود إبراهيم", email: "sara@email.com", role: "LAWYER", status: "ACTIVE", joinedAt: "2025-02-20", verified: true, applications: 8 },
  { id: "3", name: "خالد عبدالله", email: "khaled@email.com", role: "OFFICE", status: "ACTIVE", joinedAt: "2025-03-10", verified: true, applications: 0 },
  { id: "4", name: "نور أحمد حسن", email: "nour@email.com", role: "LAWYER", status: "SUSPENDED", joinedAt: "2025-04-05", verified: false, applications: 3 },
  { id: "5", name: "مكتب النور القانوني", email: "alnoor@email.com", role: "OFFICE", status: "ACTIVE", joinedAt: "2025-01-28", verified: true, applications: 0 },
  { id: "6", name: "محمد سعيد", email: "mohamed@email.com", role: "LAWYER", status: "PENDING", joinedAt: "2025-06-01", verified: false, applications: 0 },
  { id: "7", name: "فاطمة علي", email: "fatma@email.com", role: "LAWYER", status: "ACTIVE", joinedAt: "2025-05-12", verified: true, applications: 15 },
  { id: "8", name: "مكتب العدالة", email: "adala@email.com", role: "OFFICE", status: "INACTIVE", joinedAt: "2025-02-18", verified: false, applications: 0 },
  { id: "9", name: "عمر حسن", email: "omar@email.com", role: "LAWYER", status: "ACTIVE", joinedAt: "2025-04-22", verified: true, applications: 6 },
  { id: "10", name: "ليلى إبراهيم", email: "layla@email.com", role: "LAWYER", status: "ACTIVE", joinedAt: "2025-03-30", verified: false, applications: 2 },
  { id: "11", name: "مكتب المستقبل", email: "mokbel@email.com", role: "OFFICE", status: "ACTIVE", joinedAt: "2025-01-05", verified: true, applications: 0 },
  { id: "12", name: "ياسر محمد", email: "yasser@email.com", role: "LAWYER", status: "SUSPENDED", joinedAt: "2025-05-08", verified: true, applications: 9 },
];

const roleLabels: Record<string, string> = { LAWYER: "محامي", OFFICE: "مكتب" };
const statusLabels: Record<string, string> = { ACTIVE: "نشط", SUSPENDED: "معلق", PENDING: "قيد المراجعة", INACTIVE: "غير نشط" };
const statusColors: Record<string, string> = { ACTIVE: "bg-green-100 text-green-700", SUSPENDED: "bg-red-100 text-red-700", PENDING: "bg-yellow-100 text-yellow-700", INACTIVE: "bg-gray-100 text-gray-600" };

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = users.filter((u) => {
    const matchSearch = u.name.includes(search) || u.email.includes(search);
    const matchRole = roleFilter === "ALL" || u.role === roleFilter;
    const matchStatus = statusFilter === "ALL" || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="admin" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">إدارة المستخدمين</h1>
            <p className="text-muted-foreground">إدارة جميع المستخدمين المسجلين في المنصة</p>
          </div>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 ml-1" />
            تصدير
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-zameel-navy">{users.length}</p>
              <p className="text-xs text-muted-foreground">إجمالي المستخدمين</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-green-600">{users.filter((u) => u.status === "ACTIVE").length}</p>
              <p className="text-xs text-muted-foreground">النشطون</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-red-600">{users.filter((u) => u.status === "SUSPENDED").length}</p>
              <p className="text-xs text-muted-foreground">المعلقون</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-2xl font-bold text-yellow-600">{users.filter((u) => u.status === "PENDING").length}</p>
              <p className="text-xs text-muted-foreground">قيد المراجعة</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="بحث بالاسم أو البريد الإلكتروني..." value={search} onChange={(e) => setSearch(e.target.value)} className="pr-10" />
              </div>
              <div className="flex gap-2">
                <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                  <option value="ALL">جميع الأدوار</option>
                  <option value="LAWYER">محامون</option>
                  <option value="OFFICE">مكاتب</option>
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border bg-background px-3 text-sm">
                  <option value="ALL">جميع الحالات</option>
                  <option value="ACTIVE">نشط</option>
                  <option value="SUSPENDED">معلق</option>
                  <option value="PENDING">قيد المراجعة</option>
                  <option value="INACTIVE">غير نشط</option>
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-right text-muted-foreground">
                    <th className="pb-3 font-medium">المستخدم</th>
                    <th className="pb-3 font-medium">البريد الإلكتروني</th>
                    <th className="pb-3 font-medium">الدور</th>
                    <th className="pb-3 font-medium">الحالة</th>
                    <th className="pb-3 font-medium">تاريخ الانضمام</th>
                    <th className="pb-3 font-medium">التحقق</th>
                    <th className="pb-3 font-medium text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user) => (
                    <tr key={user.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white text-xs font-bold">
                            {user.name.charAt(0)}
                          </div>
                          <span className="font-medium">{user.name}</span>
                        </div>
                      </td>
                      <td className="py-3 text-muted-foreground">{user.email}</td>
                      <td className="py-3"><Badge variant="outline">{roleLabels[user.role]}</Badge></td>
                      <td className="py-3"><Badge className={statusColors[user.status]}>{statusLabels[user.status]}</Badge></td>
                      <td className="py-3 text-muted-foreground">{user.joinedAt}</td>
                      <td className="py-3">
                        {user.verified ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        ) : (
                          <Ban className="w-4 h-4 text-gray-400" />
                        )}
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-center gap-1">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Mail className="w-4 h-4" />
                          </Button>
                          {user.status === "ACTIVE" ? (
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-700">
                              <Ban className="w-4 h-4" />
                            </Button>
                          ) : user.status === "SUSPENDED" ? (
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-green-500 hover:text-green-700">
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                          ) : null}
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-muted-foreground">لا توجد نتائج مطابقة</p>
              </div>
            )}
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <p className="text-sm text-muted-foreground">عرض 1-{filtered.length} من {users.length}</p>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" disabled><ChevronRight className="w-4 h-4" /></Button>
                <Button variant="outline" size="sm" className="bg-zameel-teal text-white">1</Button>
                <Button variant="outline" size="sm" disabled><ChevronLeft className="w-4 h-4" /></Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
