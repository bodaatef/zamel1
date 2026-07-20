"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Settings,
  Globe,
  Wrench,
  Mail,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Server,
  Database,
  Cpu,
  HardDrive,
  Activity,
  Clock,
  Zap,
  ToggleLeft,
  ToggleRight,
  Save,
  RefreshCw,
  Send,
  Eye,
} from "lucide-react";

const platformModes = [
  { value: "WAITLIST", label: "قائمة الانتظار", description: "المنصة غير متاحة - التسجيل في قائمة الانتظار فقط", color: "text-gray-600", bgColor: "bg-gray-100" },
  { value: "CLOSED_BETA", label: "-beta مغلق", description: "منصة اختبار مغلقة - للمدعوين فقط", color: "text-yellow-600", bgColor: "bg-yellow-100" },
  { value: "LIVE", label: "مباشر", description: "المنصة متاحة لجميع المستخدمين", color: "text-green-600", bgColor: "bg-green-100" },
];

const featureFlags = [
  { id: "1", name: "البحث المتقدم", key: "advanced_search", enabled: true, description: "تفعيل البحث المتقدم بالفلاتر المتعددة" },
  { id: "2", name: "التحقق بالفيديو", key: "video_verification", enabled: false, description: "التحقق من المحامين عبر مكالمة فيديو" },
  { id: "3", name: "الدردشة المباشرة", key: "live_chat", enabled: true, description: "نظام دردشة مباشرة بين المكاتب والمحامين" },
  { id: "4", name: "الإشعارات الفورية", key: "push_notifications", enabled: true, description: "إرسال إشعارات فورية للمستخدمين" },
  { id: "5", name: "الدفع الإلكتروني", key: "online_payment", enabled: false, description: "تفعيل نظام الدفع الإلكتروني للاشتراكات" },
  { id: "6", name: "تحليلات متقدمة", key: "advanced_analytics", enabled: true, description: "لوحة تحليلات متقدمة للمكاتب" },
  { id: "7", name: "تصدير البيانات", key: "data_export", enabled: true, description: "تصدير البيانات بصيغ مختلفة" },
  { id: "8", name: "واجهة API", key: "api_access", enabled: false, description: "الوصول لواجهة API للمطورين" },
];

const emailTemplates = [
  { id: "1", name: "تأكيد التسجيل", key: "welcome_email", lastUpdated: "2025-07-10", active: true },
  { id: "2", name: "طلب التحقق", key: "verification_request", lastUpdated: "2025-07-08", active: true },
  { id: "3", name: "تأكيد الاشتراك", key: "subscription_confirmed", lastUpdated: "2025-06-15", active: true },
  { id: "4", name: "تنبيه انتهاء الاشتراك", key: "subscription_expiring", lastUpdated: "2025-06-01", active: true },
  { id: "5", name: "رد على البلاغ", key: "report_response", lastUpdated: "2025-05-20", active: false },
  { id: "6", name: "مرحباً بك في المنصة", key: "onboarding_d1", lastUpdated: "2025-07-01", active: true },
];

const systemHealth = [
  { name: "خادم الويب", status: "HEALTHY", uptime: "99.98%", latency: "45ms", icon: Server },
  { name: "قاعدة البيانات", status: "HEALTHY", uptime: "99.99%", latency: "12ms", icon: Database },
  { name: "خدمة الملفات", status: "WARNING", uptime: "99.50%", latency: "120ms", icon: HardDrive },
  { name: "خدمة البريد", status: "HEALTHY", uptime: "99.95%", latency: "230ms", icon: Mail },
  { name: "البحث", status: "HEALTHY", uptime: "99.97%", latency: "85ms", icon: Activity },
  { name: "الإشعارات", status: "HEALTHY", uptime: "99.99%", latency: "35ms", icon: Zap },
];

const healthColors: Record<string, string> = { HEALTHY: "text-green-600", WARNING: "text-yellow-600", DOWN: "text-red-600" };
const healthBg: Record<string, string> = { HEALTHY: "bg-green-100", WARNING: "bg-yellow-100", DOWN: "bg-red-100" };
const healthLabels: Record<string, string> = { HEALTHY: "سليم", WARNING: "تنبيه", DOWN: "معطل" };

export default function AdminSettingsPage() {
  const [currentMode, setCurrentMode] = useState("LIVE");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [flags, setFlags] = useState(featureFlags);
  const [saving, setSaving] = useState(false);

  const toggleFlag = (id: string) => {
    setFlags((prev) => prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)));
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="admin" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">إعدادات المنصة</h1>
            <p className="text-muted-foreground">إدارة إعدادات المنصة والميزات والصيانة</p>
          </div>
          <Button size="sm" className="bg-zameel-teal hover:bg-zameel-teal/90">
            <Save className="w-4 h-4 ml-1" />
            حفظ التغييرات
          </Button>
        </div>

        {/* Platform Mode */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Globe className="w-4 h-4" />
              وضع المنصة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {platformModes.map((mode) => (
                <button
                  key={mode.value}
                  onClick={() => setCurrentMode(mode.value)}
                  className={`p-4 rounded-lg border-2 text-right transition-all ${
                    currentMode === mode.value
                      ? "border-zameel-teal bg-zameel-teal/5"
                      : "border-border hover:border-zameel-teal/30"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {currentMode === mode.value ? (
                      <CheckCircle2 className="w-5 h-5 text-zameel-teal" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                    )}
                    <span className={`font-bold text-sm ${mode.color}`}>{mode.label}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{mode.description}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Maintenance Mode */}
        <Card className="mb-6 border-yellow-200">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-yellow-100 flex items-center justify-center shrink-0">
              <Wrench className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm">وضع الصيانة</p>
              <p className="text-xs text-muted-foreground">عند التفعيل، لن يتمكن المستخدمون من الوصول للمنصة</p>
            </div>
            <button
              onClick={() => setMaintenanceMode(!maintenanceMode)}
              className="flex items-center gap-2"
            >
              {maintenanceMode ? (
                <ToggleRight className="w-10 h-10 text-yellow-600" />
              ) : (
                <ToggleLeft className="w-10 h-10 text-gray-400" />
              )}
            </button>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Feature Flags */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Zap className="w-4 h-4" />
                ميزات المنصة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {flags.map((flag) => (
                  <div key={flag.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{flag.name}</p>
                        <code className="text-[10px] text-muted-foreground bg-muted px-1 rounded">{flag.key}</code>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{flag.description}</p>
                    </div>
                    <button onClick={() => toggleFlag(flag.id)} className="shrink-0">
                      {flag.enabled ? (
                        <ToggleRight className="w-8 h-8 text-green-600" />
                      ) : (
                        <ToggleLeft className="w-8 h-8 text-gray-400" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* System Health */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  صحة النظام
                </CardTitle>
                <Button variant="ghost" size="sm" className="text-xs h-7">
                  <RefreshCw className="w-3 h-3 ml-1" />
                  تحديث
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {systemHealth.map((service) => {
                  const Icon = service.icon;
                  return (
                    <div key={service.name} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className={`w-8 h-8 rounded-lg ${healthBg[service.status]} flex items-center justify-center shrink-0`}>
                        <Icon className={`w-4 h-4 ${healthColors[service.status]}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{service.name}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>الuptime: {service.uptime}</span>
                          <span>الاستجابة: {service.latency}</span>
                        </div>
                      </div>
                      <Badge className={`${healthBg[service.status]} ${healthColors[service.status]} text-[10px]`}>
                        {healthLabels[service.status]}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Email Templates */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <Mail className="w-4 h-4" />
                قوالب البريد الإلكتروني
              </CardTitle>
              <Button variant="outline" size="sm" className="text-xs h-8">
                <Send className="w-3 h-3 ml-1" />
                اختبار إرسال
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-right text-muted-foreground">
                    <th className="pb-3 font-medium">القالب</th>
                    <th className="pb-3 font-medium">المفتاح</th>
                    <th className="pb-3 font-medium">آخر تحديث</th>
                    <th className="pb-3 font-medium">الحالة</th>
                    <th className="pb-3 font-medium text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {emailTemplates.map((tpl) => (
                    <tr key={tpl.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                      <td className="py-3 font-medium">{tpl.name}</td>
                      <td className="py-3"><code className="text-xs bg-muted px-1.5 py-0.5 rounded">{tpl.key}</code></td>
                      <td className="py-3 text-muted-foreground text-xs">{tpl.lastUpdated}</td>
                      <td className="py-3">
                        <Badge className={tpl.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}>
                          {tpl.active ? "نشط" : "معطل"}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-center gap-1">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Settings className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
