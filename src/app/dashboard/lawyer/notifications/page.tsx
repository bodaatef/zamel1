"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  BellOff,
  CheckCheck,
  Briefcase,
  MessageSquare,
  FileText,
  Trash2,
  Eye,
  Clock,
  Settings,
} from "lucide-react";

type NotificationType = "application_update" | "contact_request" | "opportunity_match";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  content: string;
  time: string;
  read: boolean;
  link?: string;
}

const initialNotifications: Notification[] = [
  {
    id: "1",
    type: "application_update",
    title: "تمت مشاهدة طلبك",
    content: "مكتب أحمد محمود شاهد طلبك على وظيفة محامي متدرب - قسم العقود التجارية",
    time: "منذ ساعتين",
    read: false,
  },
  {
    id: "2",
    type: "opportunity_match",
    title: "فرصة جديدة مطابقة",
    content: "فرصة جديدة في مجال التحكيم الدولي قد تناسب مهاراتك. المكتب: الشركاء القانونيين",
    time: "منذ 5 ساعات",
    read: false,
  },
  {
    id: "3",
    type: "contact_request",
    title: "طلب تواصل جديد",
    content: "مكتب الشركاء القانونيين أرسل طلب تواصل إليك بخصوص فرصة التحكيم الدولي",
    time: "منذ يوم",
    read: false,
  },
  {
    id: "4",
    type: "application_update",
    title: "تم اختيارك في القائمة المختصرة",
    content: "تهانينا! تم اختيارك في القائمة المختصرة لفرصة تغطية الجلسات - محاكم الجيزة",
    time: "منذ يومين",
    read: true,
  },
  {
    id: "5",
    type: "application_update",
    title: "تم رفض طلبك",
    content: "نأسف، لم يتم قبول طلبك على فرصة الباحث القانوني في مركز الدراسات القانونية",
    time: "منذ 3 أيام",
    read: true,
  },
  {
    id: "6",
    type: "opportunity_match",
    title: "فرصة جديدة مطابقة",
    content: "فرصة مستشار قانوني في هاي تك ليجال قد تتوافق مع خبراتك في قانون الشركات",
    time: "منذ 4 أيام",
    read: true,
  },
  {
    id: "7",
    type: "contact_request",
    title: "رد على طلب التواصل",
    content: "المجموعة التجارية قبول طلب التواصل الخاص بك regarding صائغ العقود",
    time: "منذ أسبوع",
    read: true,
  },
  {
    id: "8",
    type: "application_update",
    title: "تم قبولك!",
    content: "مبروك! تم قبولك في فرصة مساعد محامي - قسم الأحوال الشخصية. يرجى التواصل لتحديد موعد البدء",
    time: "منذ أسبوعين",
    read: true,
  },
];

const typeConfig: Record<NotificationType, { icon: React.ReactNode; color: string; label: string }> = {
  application_update: {
    icon: <FileText className="w-4 h-4" />,
    color: "text-blue-600 bg-blue-100",
    label: "تحديث الطلب",
  },
  contact_request: {
    icon: <MessageSquare className="w-4 h-4" />,
    color: "text-purple-600 bg-purple-100",
    label: "طلب تواصل",
  },
  opportunity_match: {
    icon: <Briefcase className="w-4 h-4" />,
    color: "text-green-600 bg-green-100",
    label: "فرصة مطابقة",
  },
};

export default function LawyerNotificationsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filterType, setFilterType] = useState<string>("all");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const filtered = notifications.filter(
    (n) => filterType === "all" || n.type === filterType
  );

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="lawyer" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">الإشعارات</h1>
            <p className="text-muted-foreground">
              {unreadCount > 0
                ? `لديك ${unreadCount} إشعار غير مقروء`
                : "جميع الإشعارات مقروءة"}
            </p>
          </div>
          <div className="flex gap-2">
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={markAllAsRead}
                className="bg-zameel-teal/10 text-zameel-teal hover:bg-zameel-teal/20"
              >
                <CheckCheck className="w-4 h-4 ml-1" />
                قراءة الكل
              </Button>
            )}
          </div>
        </div>

        {/* Type Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          {[
            { key: "all", label: "الكل" },
            { key: "application_update", label: "تحديثات الطلبات" },
            { key: "contact_request", label: "طلبات التواصل" },
            { key: "opportunity_match", label: "فرص مطابقة" },
          ].map((f) => (
            <Button
              key={f.key}
              size="sm"
              variant={filterType === f.key ? "default" : "outline"}
              className={`whitespace-nowrap shrink-0 ${
                filterType === f.key ? "bg-zameel-teal" : ""
              }`}
              onClick={() => setFilterType(f.key)}
            >
              {f.key === "application_update" && <FileText className="w-3.5 h-3.5 ml-1" />}
              {f.key === "contact_request" && <MessageSquare className="w-3.5 h-3.5 ml-1" />}
              {f.key === "opportunity_match" && <Briefcase className="w-3.5 h-3.5 ml-1" />}
              {f.label}
            </Button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filtered.map((notif) => {
            const typeConf = typeConfig[notif.type];
            return (
              <Card
                key={notif.id}
                className={`transition-all hover:border-zameel-teal/30 ${
                  !notif.read
                    ? "border-r-4 border-r-zameel-teal bg-zameel-teal/5"
                    : ""
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${typeConf.color}`}
                    >
                      {typeConf.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3
                          className={`text-sm ${!notif.read ? "font-bold" : "font-medium"}`}
                        >
                          {notif.title}
                        </h3>
                        {!notif.read && (
                          <Badge className="bg-zameel-teal text-white text-[10px] px-1.5 py-0">
                            جديد
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-[10px]">
                          {typeConf.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {notif.content}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {notif.time}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      {!notif.read && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-zameel-teal h-8 px-2"
                          onClick={() => markAsRead(notif.id)}
                        >
                          <Eye className="w-4 h-4 ml-1" />
                          قراءة
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 h-8 px-2"
                        onClick={() => deleteNotification(notif.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {filtered.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <BellOff className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="font-bold text-lg mb-2">لا توجد إشعارات</h3>
                <p className="text-sm text-muted-foreground">
                  {filterType === "all"
                    ? "ليس لديك أي إشعارات حالياً"
                    : "لا توجد إشعارات في هذا التصنيف"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
