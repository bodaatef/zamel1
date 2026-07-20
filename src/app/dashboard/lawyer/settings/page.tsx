"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Settings,
  Mail,
  Lock,
  Bell,
  Globe,
  Trash2,
  Save,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export default function LawyerSettingsPage() {
  const [activeSection, setActiveSection] = useState<string>("email");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [emailData, setEmailData] = useState({
    currentEmail: "ahmed@example.com",
    newEmail: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [preferences, setPreferences] = useState({
    language: "ar",
    emailNotifications: true,
    pushNotifications: true,
    newOpportunityAlerts: true,
    applicationUpdates: true,
    contactRequests: true,
    weeklyDigest: false,
  });

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }, 1000);
  };

  const sections = [
    { key: "email", label: "البريد الإلكتروني", icon: Mail },
    { key: "password", label: "كلمة المرور", icon: Lock },
    { key: "notifications", label: "تفضيلات الإشعارات", icon: Bell },
    { key: "language", label: "اللغة", icon: Globe },
    { key: "danger", label: "حذف الحساب", icon: Trash2 },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="lawyer" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">الإعدادات</h1>
            <p className="text-muted-foreground">إدارة حسابك وتفضيلاتك</p>
          </div>
          {saved && (
            <Badge className="bg-green-100 text-green-700">
              <CheckCircle2 className="w-3.5 h-3.5 ml-1" />
              تم الحفظ
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Nav */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-2">
                {sections.map((section) => (
                  <button
                    key={section.key}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      activeSection === section.key
                        ? "bg-zameel-teal text-white"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                    onClick={() => setActiveSection(section.key)}
                  >
                    <section.icon className="w-4 h-4" />
                    {section.label}
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Email Section */}
            {activeSection === "email" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Mail className="w-5 h-5 text-zameel-teal" />
                    تغيير البريد الإلكتروني
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">البريد الحالي</label>
                    <Input
                      value={emailData.currentEmail}
                      disabled
                      dir="ltr"
                      className="bg-muted"
                    />
                    <Badge className="bg-green-100 text-green-700 text-[10px]">
                      <CheckCircle2 className="w-3 h-3 ml-1" /> موثق
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">البريد الجديد</label>
                    <Input
                      placeholder="أدخل البريد الإلكتروني الجديد"
                      value={emailData.newEmail}
                      onChange={(e) =>
                        setEmailData((p) => ({ ...p, newEmail: e.target.value }))
                      }
                      dir="ltr"
                    />
                  </div>
                  <Button className="bg-zameel-teal" onClick={handleSave} disabled={saving || !emailData.newEmail}>
                    {saving ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : <Save className="w-4 h-4 ml-2" />}
                    تحديث البريد
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Password Section */}
            {activeSection === "password" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Lock className="w-5 h-5 text-zameel-teal" />
                    تغيير كلمة المرور
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">كلمة المرور الحالية</label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="أدخل كلمة المرور الحالية"
                        value={passwordData.currentPassword}
                        onChange={(e) =>
                          setPasswordData((p) => ({
                            ...p,
                            currentPassword: e.target.value,
                          }))
                        }
                      />
                      <button
                        type="button"
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">كلمة المرور الجديدة</label>
                    <Input
                      type="password"
                      placeholder="أدخل كلمة المرور الجديدة"
                      value={passwordData.newPassword}
                      onChange={(e) =>
                        setPasswordData((p) => ({
                          ...p,
                          newPassword: e.target.value,
                        }))
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      يجب أن تكون 8 أحرف على الأقل وتحتوي على حرف ورقم
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">تأكيد كلمة المرور</label>
                    <Input
                      type="password"
                      placeholder="أعد إدخال كلمة المرور الجديدة"
                      value={passwordData.confirmPassword}
                      onChange={(e) =>
                        setPasswordData((p) => ({
                          ...p,
                          confirmPassword: e.target.value,
                        }))
                      }
                    />
                    {passwordData.confirmPassword &&
                      passwordData.newPassword !== passwordData.confirmPassword && (
                        <p className="text-xs text-red-500">كلمتا المرور غير متطابقتين</p>
                      )}
                  </div>
                  <Button
                    className="bg-zameel-teal"
                    onClick={handleSave}
                    disabled={
                      saving ||
                      !passwordData.currentPassword ||
                      !passwordData.newPassword ||
                      passwordData.newPassword !== passwordData.confirmPassword
                    }
                  >
                    {saving ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : <Save className="w-4 h-4 ml-2" />}
                    تحديث كلمة المرور
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Notifications Section */}
            {activeSection === "notifications" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Bell className="w-5 h-5 text-zameel-teal" />
                    تفضيلات الإشعارات
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    {
                      key: "emailNotifications",
                      label: "إشعارات البريد الإلكتروني",
                      desc: "استلام إشعارات عبر البريد",
                    },
                    {
                      key: "pushNotifications",
                      label: "الإشعارات الفورية",
                      desc: "إشعارات مباشرة على الجهاز",
                    },
                    {
                      key: "newOpportunityAlerts",
                      label: "تنبيهات الفرص الجديدة",
                      desc: "إشعار عند وجود فرصة جديدة تطابق مهاراتك",
                    },
                    {
                      key: "applicationUpdates",
                      label: "تحديثات الطلبات",
                      desc: "إشعار عند تحديث حالة أي طلب",
                    },
                    {
                      key: "contactRequests",
                      label: "طلبات التواصل",
                      desc: "إشعار عند استلام طلب تواصل",
                    },
                    {
                      key: "weeklyDigest",
                      label: "الملخص الأسبوعي",
                      desc: "ملخص أسبوعي للنشاط والفرص الجديدة",
                    },
                  ].map((pref) => (
                    <div
                      key={pref.key}
                      className="flex items-center justify-between p-3 rounded-lg border hover:border-zameel-teal/30 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium">{pref.label}</p>
                        <p className="text-xs text-muted-foreground">{pref.desc}</p>
                      </div>
                      <button
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          preferences[pref.key as keyof typeof preferences]
                            ? "bg-zameel-teal"
                            : "bg-muted"
                        }`}
                        onClick={() =>
                          setPreferences((p) => ({
                            ...p,
                            [pref.key]: !p[pref.key as keyof typeof p],
                          }))
                        }
                      >
                        <div
                          className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                            preferences[pref.key as keyof typeof preferences]
                              ? "right-1"
                              : "right-7"
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                  <Button className="bg-zameel-teal" onClick={handleSave} disabled={saving}>
                    {saving ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : <Save className="w-4 h-4 ml-2" />}
                    حفظ التفضيلات
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Language Section */}
            {activeSection === "language" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Globe className="w-5 h-5 text-zameel-teal" />
                    اللغة
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {[
                      { key: "ar", label: "العربية", native: "العربية" },
                      { key: "en", label: "الإنجليزية", native: "English" },
                    ].map((lang) => (
                      <button
                        key={lang.key}
                        className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors ${
                          preferences.language === lang.key
                            ? "border-zameel-teal bg-zameel-teal/5"
                            : "hover:border-zameel-teal/30"
                        }`}
                        onClick={() =>
                          setPreferences((p) => ({ ...p, language: lang.key }))
                        }
                      >
                        <div className="flex items-center gap-3">
                          <Globe className="w-5 h-5 text-muted-foreground" />
                          <div className="text-right">
                            <p className="text-sm font-medium">{lang.label}</p>
                            <p className="text-xs text-muted-foreground">{lang.native}</p>
                          </div>
                        </div>
                        {preferences.language === lang.key && (
                          <CheckCircle2 className="w-5 h-5 text-zameel-teal" />
                        )}
                      </button>
                    ))}
                  </div>
                  <Button className="bg-zameel-teal" onClick={handleSave} disabled={saving}>
                    {saving ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : <Save className="w-4 h-4 ml-2" />}
                    حفظ اللغة
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Danger Zone */}
            {activeSection === "danger" && (
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2 text-red-600">
                    <Trash2 className="w-5 h-5" />
                    حذف الحساب
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-200">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-red-800 dark:text-red-200">
                          تحذير: هذا الإجراء لا يمكن التراجع عنه
                        </p>
                        <p className="text-xs text-red-600 dark:text-red-300 mt-1">
                          سيتم حذف حسابك وجميع بياناتك نهائياً. لن تتمكن من استرجاع أي بيانات.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">البيانات التي سيتم حذفها:</p>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      <li>- الملف الشخصي والمعلومات الشخصية</li>
                      <li>- جميع الطلبات المحملة والتاريخ</li>
                      <li>- طلبات التواصل والمحادثات</li>
                      <li>- المحفوظات وتفضيلاتك</li>
                    </ul>
                  </div>

                  {!showDeleteConfirm ? (
                    <Button
                      variant="destructive"
                      onClick={() => setShowDeleteConfirm(true)}
                    >
                      <Trash2 className="w-4 h-4 ml-2" />
                      حذف الحساب
                    </Button>
                  ) : (
                    <div className="space-y-3 p-4 rounded-lg border border-red-200 bg-red-50/50">
                      <p className="text-sm font-medium text-red-700">
                        اكتب &quot;حذف حسابي&quot; للتأكيد:
                      </p>
                      <Input
                        placeholder='اكتب "حذف حسابي"'
                        className="border-red-300"
                      />
                      <div className="flex gap-2">
                        <Button variant="destructive" disabled>
                          <Trash2 className="w-4 h-4 ml-2" />
                          تأكيد الحذف
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setShowDeleteConfirm(false)}
                        >
                          إلغاء
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
