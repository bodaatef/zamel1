"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import {
  Building2,
  Camera,
  Save,
  MapPin,
  Phone,
  Mail,
  Globe,
  Users,
  Briefcase,
  CheckCircle2,
  Pencil,
} from "lucide-react";

export default function OfficeProfilePage() {
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: "مكتب الأفاق القانونية",
    description:
      "مكتب متخصص في القانون التجاري والأعمال والتحكيم الدولي، تأسس عام 2015 ويضم نخبة من المحامين المتخصصين.",
    specialization: "قانون تجاري",
    teamSize: "12",
    governorate: "cairo",
    district: "nasr-city",
    address: "شارع مصطفى النحاس، مدينة نصر، القاهرة",
    phone: "0222734567",
    mobile: "01012345678",
    email: "info@alafaq-law.com",
    website: "https://alafaq-law.com",
    foundedYear: "2015",
    licenseNumber: "MO-2015-4567",
  });

  const specializations = [
    "قانون تجاري",
    "قانون مدني",
    "قانون جنائي",
    "قانون عمل",
    "تحكيم دولي",
    "ملكية فكرية",
    "عقارات",
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="office" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">ملف المكتب</h1>
            <p className="text-muted-foreground">
              إدارة معلومات مكتبك وبيانات التواصل
            </p>
          </div>
          <Button
            onClick={() => setIsEditing(!isEditing)}
            className="bg-zameel-teal hover:bg-zameel-teal/90"
          >
            {isEditing ? (
              <>
                <Save className="w-4 h-4 ml-2" />
                حفظ التغييرات
              </>
            ) : (
              <>
                <Pencil className="w-4 h-4 ml-2" />
                تعديل الملف
              </>
            )}
          </Button>
        </div>

        {/* Logo & Basic Info */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative">
                <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                  أ
                </div>
                {isEditing && (
                  <button className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-zameel-teal text-white flex items-center justify-center shadow-lg hover:bg-zameel-teal/90 transition-colors">
                    <Camera className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex-1 text-center sm:text-right">
                <h2 className="text-xl font-bold">{formData.name}</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {formData.description}
                </p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
                  <Badge className="bg-zameel-teal/10 text-zameel-teal">
                    {formData.specialization}
                  </Badge>
                  <Badge variant="secondary">
                    <Users className="w-3 h-3 ml-1" />
                    {formData.teamSize} عضو
                  </Badge>
                  <Badge variant="secondary">
                    <Building2 className="w-3 h-3 ml-1" />
                    تأسس {formData.foundedYear}
                  </Badge>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                    <CheckCircle2 className="w-3 h-3 ml-1" />
                    موثق
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-zameel-teal" />
                  المعلومات الأساسية
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">اسم المكتب *</label>
                  <Input
                    value={formData.name}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">وصف المكتب</label>
                  <Textarea
                    value={formData.description}
                    rows={3}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">التخصص الرئيسي</label>
                    <Select
                      value={formData.specialization}
                      disabled={!isEditing}
                      onValueChange={(v) =>
                        setFormData({ ...formData, specialization: v })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {specializations.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">عدد أعضاء الفريق</label>
                    <Input
                      type="number"
                      value={formData.teamSize}
                      disabled={!isEditing}
                      onChange={(e) =>
                        setFormData({ ...formData, teamSize: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">سنة التأسيس</label>
                    <Input
                      value={formData.foundedYear}
                      disabled={!isEditing}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          foundedYear: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">رقم الترخيص</label>
                    <Input
                      value={formData.licenseNumber}
                      disabled={!isEditing}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          licenseNumber: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Phone className="w-5 h-5 text-zameel-teal" />
                  بيانات التواصل
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <Phone className="w-4 h-4" /> الهاتف الثابت
                    </label>
                    <Input
                      value={formData.phone}
                      dir="ltr"
                      disabled={!isEditing}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <Phone className="w-4 h-4" /> المحمول
                    </label>
                    <Input
                      value={formData.mobile}
                      dir="ltr"
                      disabled={!isEditing}
                      onChange={(e) =>
                        setFormData({ ...formData, mobile: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <Mail className="w-4 h-4" /> البريد الإلكتروني
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      dir="ltr"
                      disabled={!isEditing}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <Globe className="w-4 h-4" /> الموقع الإلكتروني
                    </label>
                    <Input
                      value={formData.website}
                      dir="ltr"
                      disabled={!isEditing}
                      onChange={(e) =>
                        setFormData({ ...formData, website: e.target.value })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Location */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-zameel-teal" />
                  الموقع
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">المحافظة</label>
                    <Select
                      value={formData.governorate}
                      disabled={!isEditing}
                      onValueChange={(v) =>
                        setFormData({ ...formData, governorate: v })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cairo">القاهرة</SelectItem>
                        <SelectItem value="giza">الجيزة</SelectItem>
                        <SelectItem value="alexandria">الإسكندرية</SelectItem>
                        <SelectItem value="sharqia">الشرقية</SelectItem>
                        <SelectItem value="qalyubia">القليوبية</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">الحي / المنطقة</label>
                    <Input
                      value={formData.district}
                      disabled={!isEditing}
                      onChange={(e) =>
                        setFormData({ ...formData, district: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">العنوان التفصيلي</label>
                  <Input
                    value={formData.address}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Completion */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">اكتمال الملف</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <div className="w-20 h-20 rounded-full bg-zameel-teal/10 flex items-center justify-center mx-auto mb-3">
                    <span className="text-2xl font-bold text-zameel-teal">85%</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    ملفك مكتمل بنسبة جيدة
                  </p>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle2 className="w-4 h-4" />
                    المعلومات الأساسية
                  </div>
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle2 className="w-4 h-4" />
                    بيانات التواصل
                  </div>
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle2 className="w-4 h-4" />
                    الموقع
                  </div>
                  <div className="flex items-center gap-2 text-orange-500">
                    <span className="w-4 h-4 rounded-full border-2 border-orange-500 flex items-center justify-center text-[10px]">
                      2
                    </span>
                    الشعار والصور
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">إحصائيات المكتب</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">
                    الإعلانات المنشورة
                  </span>
                  <span className="font-bold">12</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">
                    إجمالي المتقدمين
                  </span>
                  <span className="font-bold">156</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-sm text-muted-foreground">
                    التقييم
                  </span>
                  <span className="font-bold text-yellow-600">4.7 ★</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-sm text-muted-foreground">
                    months active
                  </span>
                  <span className="font-bold">24 شهر</span>
                </div>
              </CardContent>
            </Card>

            {/* Verification */}
            <Card className="border-green-200 bg-green-50 dark:bg-green-900/10">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                  <div>
                    <p className="font-bold text-sm text-green-800 dark:text-green-200">
                      المكتب موثق ✓
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-400">
                      تم التحقق من الترخيص النقابي
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
