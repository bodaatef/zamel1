"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import {
  User,
  Camera,
  Save,
  MapPin,
  Briefcase,
  Languages,
  Award,
  CheckCircle2,
} from "lucide-react";

export default function LawyerProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: "أحمد",
    lastName: "محمد عبدالله",
    email: "ahmed@example.com",
    phone: "01012345678",
    bio: "محامي متخصص في القانون التجاري والأعمال بخبرة 5 سنوات.",
    governorate: "cairo",
    city: "nasr-city",
    barDegree: "MUBAZI",
    barNumber: "123456",
    yearsOfExperience: "5",
    expectedSalaryMin: "10000",
    expectedSalaryMax: "15000",
  });

  const skills = ["قانون تجاري", "عقود", "تحكيم", "مساهمات", "ملكية فكرية"];
  const languages = ["العربية (أم)", "الإنجليزية (جيد جداً)"];
  const practiceAreas = ["قانون تجاري", "عقود", "تحكيم"];

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="lawyer" />
      
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">ملفي الشخصي</h1>
            <p className="text-muted-foreground">إدارة معلوماتك ومهاراتك المهنية</p>
          </div>
          <Button
            onClick={() => setIsEditing(!isEditing)}
            className="bg-zameel-teal"
          >
            <Save className="w-4 h-4 ml-2" />
            {isEditing ? "حفظ التغييرات" : "تعديل الملف"}
          </Button>
        </div>

        {/* Profile Completion */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-sm">اكتمال الملف</span>
              <span className="text-zameel-teal font-bold">75%</span>
            </div>
            <Progress value={75} className="h-2" />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="w-5 h-5 text-zameel-teal" />
                  المعلومات الشخصية
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy flex items-center justify-center text-white text-3xl font-bold">
                      أ
                    </div>
                    {isEditing && (
                      <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-zameel-teal text-white flex items-center justify-center shadow-lg">
                        <Camera className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-lg">{formData.firstName} {formData.lastName}</p>
                    <p className="text-sm text-muted-foreground">محامي بالاستئناف العليا</p>
                    <Badge variant="secondary" className="mt-1 bg-blue-100 text-blue-700">
                      موثق ✓
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">الاسم الأول *</label>
                    <Input value={formData.firstName} disabled={!isEditing} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">اسم العائلة *</label>
                    <Input value={formData.lastName} disabled={!isEditing} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">البريد الإلكتروني</label>
                    <Input type="email" value={formData.email} dir="ltr" disabled={!isEditing} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">رقم الهاتف</label>
                    <Input type="tel" value={formData.phone} dir="ltr" disabled={!isEditing} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">نبذة عنك</label>
                  <Textarea value={formData.bio} rows={3} disabled={!isEditing} />
                </div>
              </CardContent>
            </Card>

            {/* Professional Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-zameel-teal" />
                  المعلومات المهنية
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">درجة القيد</label>
                    <Select value={formData.barDegree} disabled={!isEditing}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MUBAZI">مبزّز (المحاكم الابتدائية)</SelectItem>
                        <SelectItem value="QABIL">قابل (محاكم الاستئناف)</SelectItem>
                        <SelectItem value="NAZIH">ناظر (الاستئناف العليا)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">رقم القيد</label>
                    <Input value={formData.barNumber} disabled={!isEditing} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">سنوات الخبرة</label>
                    <Input type="number" value={formData.yearsOfExperience} disabled={!isEditing} />
                  </div>
                </div>

                {/* Skills */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">المهارات</label>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="px-3 py-1">{skill}</Badge>
                    ))}
                  </div>
                </div>

                {/* Practice Areas */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">التخصصات</label>
                  <div className="flex flex-wrap gap-2">
                    {practiceAreas.map((area) => (
                      <Badge key={area} className="bg-zameel-teal/10 text-zameel-teal px-3 py-1">{area}</Badge>
                    ))}
                  </div>
                </div>

                {/* Languages */}
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1">
                    <Languages className="w-4 h-4" /> اللغات
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {languages.map((lang) => (
                      <Badge key={lang} variant="outline" className="px-3 py-1">{lang}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Location & Preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-zameel-teal" />
                  الموقع والتفضيلات
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">المحافظة</label>
                    <Select value={formData.governorate} disabled={!isEditing}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cairo">القاهرة</SelectItem>
                        <SelectItem value="giza">الجيزة</SelectItem>
                        <SelectItem value="alexandria">الإسكندرية</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">الراتب المتوقع</label>
                    <div className="flex gap-2">
                      <Input placeholder="من" value={formData.expectedSalaryMin} disabled={!isEditing} dir="ltr" />
                      <Input placeholder="إلى" value={formData.expectedSalaryMax} disabled={!isEditing} dir="ltr" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Stats */}
            <Card>
              <CardHeader><CardTitle className="text-base">إحصائيات</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between py-2 border-b"><span className="text-sm text-muted-foreground">مشاهدات</span><span className="font-bold">234</span></div>
                <div className="flex justify-between py-2 border-b"><span className="text-sm text-muted-foreground">طلبات تواصل</span><span className="font-bold">18</span></div>
                <div className="flex justify-between py-2"><span className="text-sm text-muted-foreground">التقييم</span><span className="font-bold text-yellow-600">⭐ 4.8</span></div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card className="bg-zameel-sand/50">
              <CardContent className="p-4">
                <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-zameel-gold" /> نصائح لتحسين ملفك
                </h4>
                <ul className="space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> أضف صورة احترافية</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> اكتب نبذة تفصيلية</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> حدد تخصصاتك بدقة</li>
                </ul>
              </CardContent>
            </Card>

            {/* Verification */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                  <div>
                    <p className="font-bold text-sm">الحساب موثق ✓</p>
                    <p className="text-xs text-muted-foreground">تم التحقق من كارنيه النقابة</p>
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
