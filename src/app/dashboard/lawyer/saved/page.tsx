"use client";

import { useState } from "react";
import Link from "next/link";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Heart,
  Search,
  Building2,
  MapPin,
  Calendar,
  Trash2,
  ExternalLink,
  Briefcase,
  Clock,
} from "lucide-react";

interface SavedOpportunity {
  id: string;
  title: string;
  officeName: string;
  location: string;
  type: string;
  salary: string;
  deadline: string;
  savedAt: string;
  status: "active" | "closed";
}

const initialSaved: SavedOpportunity[] = [
  {
    id: "1",
    title: "محامي تحكيم دولي",
    officeName: "مكتب الشركاء القانونيين",
    location: "القاهرة، التجمع الخامس",
    type: "دوام كامل",
    salary: "25,000 - 35,000 ج.م",
    deadline: "1 أغسطس 2026",
    savedAt: "منذ يومين",
    status: "active",
  },
  {
    id: "2",
    title: "محامي أحوال شخصية",
    officeName: "مكتب د. فاطمة حسن",
    location: "الجيزة، الدقي",
    type: "دوام كامل",
    salary: "10,000 - 15,000 ج.م",
    deadline: "5 أغسطس 2026",
    savedAt: "منذ 3 أيام",
    status: "active",
  },
  {
    id: "3",
    title: "مستشار قانوني - شركات الناشئة",
    officeName: "هاي تك ليجال",
    location: "القاهرة، وسط البلد",
    type: "oggled",
    salary: "18,000 - 25,000 ج.م",
    deadline: "15 يوليو 2026",
    savedAt: "منذ أسبوع",
    status: "active",
  },
  {
    id: "4",
    title: "باحث قانوني - بدوام جزئي",
    officeName: "مركز الدراسات القانونية",
    location: "الإسكندرية",
    type: "دوام جزئي",
    salary: "5,000 - 7,000 ج.م",
    deadline: "20 يوليو 2026",
    savedAt: "منذ أسبوعين",
    status: "closed",
  },
  {
    id: "5",
    title: "محامي استئناف",
    officeName: "مكتب العدالة الدولية",
    location: "القاهرة، المعادي",
    type: "دوام كامل",
    salary: "20,000 - 30,000 ج.م",
    deadline: "10 أغسطس 2026",
    savedAt: "منذ 5 أيام",
    status: "active",
  },
];

export default function LawyerSavedPage() {
  const [saved, setSaved] = useState<SavedOpportunity[]>(initialSaved);
  const [searchQuery, setSearchQuery] = useState("");

  const removeSaved = (id: string) => {
    setSaved((prev) => prev.filter((s) => s.id !== id));
  };

  const filtered = saved.filter(
    (s) =>
      s.title.includes(searchQuery) ||
      s.officeName.includes(searchQuery) ||
      s.location.includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="lawyer" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">المحفوظات</h1>
            <p className="text-muted-foreground">
              الفرص المحفوظة ({saved.length})
            </p>
          </div>
          <Link href="/opportunities">
            <Button className="bg-zameel-teal hover:bg-zameel-teal/90">
              <Briefcase className="w-4 h-4 ml-2" />
              تصفح المزيد
            </Button>
          </Link>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="ابحث في المحفوظات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10"
          />
        </div>

        {/* Saved List */}
        <div className="space-y-4">
          {filtered.map((item) => (
            <Card
              key={item.id}
              className="hover:border-zameel-teal/30 transition-colors group"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-bold text-sm">{item.title}</h3>
                      {item.status === "active" ? (
                        <Badge className="bg-green-100 text-green-700">
                          نشطة
                        </Badge>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-700">
                          مغلقة
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3" /> {item.officeName}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {item.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {item.type}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> الموعد النهائي: {item.deadline}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2">
                      <p className="text-sm text-zameel-teal font-medium">
                        {item.salary}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        حُفظ {item.savedAt}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Link href={`/opportunities/${item.id}`}>
                      <Button size="sm" variant="outline">
                        <ExternalLink className="w-4 h-4 ml-1" />
                        عرض
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => removeSaved(item.id)}
                    >
                      <Trash2 className="w-4 h-4 ml-1" />
                      إزالة
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {filtered.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="font-bold text-lg mb-2">
                  {searchQuery ? "لا توجد نتائج" : "لا توجد محفوظات"}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {searchQuery
                    ? "لم نجد نتائج مطابقة لبحثك"
                    : "احفظ الفرص المهتمة بها للاستعراض لاحقاً"}
                </p>
                {!searchQuery && (
                  <Link href="/opportunities">
                    <Button className="bg-zameel-teal">تصفح الفرص</Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
