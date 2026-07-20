"use client";

import { useState } from "react";
import Link from "next/link";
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
  ArrowRight,
  FileText,
  MapPin,
  Briefcase,
  Calendar,
  DollarSign,
  Save,
  Send,
  AlertCircle,
  Info,
  Plus,
  X,
} from "lucide-react";

export default function NewOpportunityPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    requirements: "",
    location: "",
    type: "",
    salaryMin: "",
    salaryMax: "",
    deadline: "",
    experienceLevel: "",
    educationLevel: "",
  });

  const requirementsList = formData.requirements
    ? formData.requirements.split("\n").filter((r) => r.trim())
    : [];

  const handleSubmit = async (isDraft: boolean) => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    if (isDraft) {
      setSaved(true);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="office" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/office/opportunities">
              <Button variant="ghost" size="sm">
                <ArrowRight className="w-4 h-4 ml-1" />
                رجوع
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-zameel-navy">
                نشر فرصة جديدة
              </h1>
              <p className="text-muted-foreground">
                أضف تفاصيل الفرصة الوظيفة لجذب المرشحين المناسبين
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleSubmit(true)}
              disabled={isSubmitting}
            >
              <Save className="w-4 h-4 ml-2" />
              حفظ كمسودة
            </Button>
            <Button
              className="bg-zameel-teal hover:bg-zameel-teal/90"
              onClick={() => handleSubmit(false)}
              disabled={isSubmitting}
            >
              <Send className="w-4 h-4 ml-2" />
              {isSubmitting ? "جاري النشر..." : "نشر الفرصة"}
            </Button>
          </div>
        </div>

        {saved && (
          <Card className="mb-6 border-green-200 bg-green-50 dark:bg-green-900/10">
            <CardContent className="p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-green-600" />
              <p className="text-sm text-green-800 dark:text-green-200">
                تم حفظ الفرصة كمسودة. يمكنك العودة لنشرها لاحقاً.
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="w-5 h-5 text-zameel-teal" />
                  المعلومات الأساسية
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    عنوان الفرصة <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="مثال: محامي متدرب - قسم العقود التجارية"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    اختر عنواناً واضحاً وصفياً يجذب المرشحين
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    وصف الفرصة <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    placeholder="اكتب وصفاً تفصيلياً للفرصة، المهام Responsibilities، بيئة العمل..."
                    rows={6}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    المتطلبات والمؤهلات
                  </label>
                  <Textarea
                    placeholder={"اكتب كل متطلب في سطر منفصل:\n- بكالوريوس حقوق\n- خبرة سنتين على الأقل\n- إجادة اللغة الإنجليزية"}
                    rows={5}
                    value={formData.requirements}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        requirements: e.target.value,
                      })
                    }
                  />
                  {requirementsList.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {requirementsList.map((req, i) => (
                        <Badge key={i} variant="secondary" className="px-3 py-1">
                          {req.trim()}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Job Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-zameel-teal" />
                  تفاصيل الفرصة
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      نوع الفرصة <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={formData.type}
                      onValueChange={(v) =>
                        setFormData({ ...formData, type: v })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر النوع" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FULL_TIME_JOB">دوام كامل</SelectItem>
                        <SelectItem value="PART_TIME">دوام جزئي</SelectItem>
                        <SelectItem value="INTERNSHIP">تدريب</SelectItem>
                        <SelectItem value="COURT_COVERAGE">تغطية جلسات</SelectItem>
                        <SelectItem value="FREELANCE">عمل حر</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      مستوى الخبرة المطلوب
                    </label>
                    <Select
                      value={formData.experienceLevel}
                      onValueChange={(v) =>
                        setFormData({ ...formData, experienceLevel: v })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر المستوى" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ENTRY">مبتدئ (0-2 سنة)</SelectItem>
                        <SelectItem value="MID">متوسط (2-5 سنوات)</SelectItem>
                        <SelectItem value="SENIOR">متقدم (5-10 سنوات)</SelectItem>
                        <SelectItem value="EXPERT">خبير (+10 سنوات)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">المستوى التعليمي</label>
                    <Select
                      value={formData.educationLevel}
                      onValueChange={(v) =>
                        setFormData({ ...formData, educationLevel: v })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر المستوى" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="BACHELOR">بكالوريوس حقوق</SelectItem>
                        <SelectItem value="MASTER">ماجستير</SelectItem>
                        <SelectItem value="PHD">دكتوراه</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-1">
                      <Calendar className="w-4 h-4" /> الموعد النهائي للتقديم{' '}
                      <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="date"
                      value={formData.deadline}
                      onChange={(e) =>
                        setFormData({ ...formData, deadline: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> الموقع
                  </label>
                  <Input
                    placeholder="مثال: مدينة نصر، القاهرة"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1">
                    <DollarSign className="w-4 h-4" /> نطاق الراتب (اختياري)
                  </label>
                  <div className="flex gap-3">
                    <Input
                      type="number"
                      placeholder="من (جنيه)"
                      value={formData.salaryMin}
                      onChange={(e) =>
                        setFormData({ ...formData, salaryMin: e.target.value })
                      }
                      dir="ltr"
                    />
                    <span className="self-center text-muted-foreground">—</span>
                    <Input
                      type="number"
                      placeholder="إلى (جنيه)"
                      value={formData.salaryMax}
                      onChange={(e) =>
                        setFormData({ ...formData, salaryMax: e.target.value })
                      }
                      dir="ltr"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Preview Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">معاينة الإعلان</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-4 rounded-lg border bg-muted/30">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-zameel-teal/10 flex items-center justify-center">
                      <Briefcase className="w-5 h-5 text-zameel-teal" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">
                        {formData.title || "عنوان الفرصة"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        مكتب الأفاق القانونية
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {formData.type && (
                      <Badge variant="outline">
                        {formData.type === "FULL_TIME_JOB"
                          ? "دوام كامل"
                          : formData.type === "PART_TIME"
                          ? "دوام جزئي"
                          : formData.type === "INTERNSHIP"
                          ? "تدريب"
                          : "تغطية جلسات"}
                      </Badge>
                    )}
                    {formData.location && (
                      <Badge variant="outline">
                        <MapPin className="w-3 h-3 ml-1" />
                        {formData.location}
                      </Badge>
                    )}
                    {(formData.salaryMin || formData.salaryMax) && (
                      <Badge variant="outline">
                        <DollarSign className="w-3 h-3 ml-1" />
                        {formData.salaryMin && formData.salaryMax
                          ? `${formData.salaryMin} - ${formData.salaryMax} ج.م`
                          : formData.salaryMin
                          ? `من ${formData.salaryMin} ج.م`
                          : `حتى ${formData.salaryMax} ج.م`}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card className="bg-zameel-sand/50">
              <CardContent className="p-4">
                <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                  <Info className="w-4 h-4 text-zameel-teal" />
                  نصائح لنشر إعلان فعال
                </h4>
                <ul className="space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-zameel-teal/10 flex items-center justify-center shrink-0 text-zameel-teal font-bold">
                      1
                    </span>
                    اكتب عنواناً واضحاً ومحدداً للوظيفة
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-zameel-teal/10 flex items-center justify-center shrink-0 text-zameel-teal font-bold">
                      2
                    </span>
                    اذكر المتطلبات الأساسية بدقة
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-zameel-teal/10 flex items-center justify-center shrink-0 text-zameel-teal font-bold">
                      3
                    </span>
                    حدد نطاق الراتب لجذب المرشحين المناسبين
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-zameel-teal/10 flex items-center justify-center shrink-0 text-zameel-teal font-bold">
                      4
                    </span>
                    وصف مميزات العمل في مكتبك
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Remaining Slots */}
            <Card className="border-zameel-gold/30 bg-gradient-to-r from-zameel-gold/5 to-transparent">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-zameel-gold/20 flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5 text-zameel-gold" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">الفرص المتبقية</p>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-bold text-zameel-teal">1</span> من 5 إعلانات في خطتك الحالية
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
