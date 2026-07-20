"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Shield,
  Upload,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  X,
  Camera,
  Eye,
} from "lucide-react";

type VerificationStep = "upload" | "review" | "verified";
type DocumentStatus = "pending" | "uploaded" | "approved" | "rejected";

interface UploadedDoc {
  id: string;
  name: string;
  type: string;
  status: DocumentStatus;
  preview?: string;
}

export default function LawyerVerificationPage() {
  const [currentStep, setCurrentStep] = useState<VerificationStep>("upload");
  const [documents, setDocuments] = useState<UploadedDoc[]>([
    { id: "1", name: "البطاقة الوطنية", type: "national_id", status: "approved" },
  ]);
  const [uploadingType, setUploadingType] = useState<string | null>(null);

  const steps = [
    { key: "upload", label: "رفع المستندات", icon: Upload },
    { key: "review", label: "مراجعة الطلب", icon: Clock },
    { key: "verified", label: "حساب موثق", icon: CheckCircle2 },
  ];

  const requiredDocs = [
    {
      type: "national_id",
      title: "البطاقة الوطنية للرقم القومي",
      description: "صورة واضحة من الوجهين للبطاقة",
      required: true,
    },
    {
      type: "bar_card",
      title: "كارنيه النقابة",
      description: "كارنيه النقابة ساري المفعول",
      required: true,
    },
    {
      type: "degree",
      title: "شهادة التخرج",
      description: "شهادة الليسانس أو الإجازة في الحقوق (اختياري)",
      required: false,
    },
  ];

  const handleUpload = (type: string) => {
    setUploadingType(type);
    setTimeout(() => {
      setDocuments((prev) => {
        const exists = prev.find((d) => d.type === type);
        if (exists) {
          return prev.map((d) =>
            d.type === type ? { ...d, status: "uploaded" as DocumentStatus } : d
          );
        }
        const doc = requiredDocs.find((d) => d.type === type);
        return [
          ...prev,
          {
            id: Date.now().toString(),
            name: doc?.title || type,
            type,
            status: "uploaded" as DocumentStatus,
          },
        ];
      });
      setUploadingType(null);
    }, 1500);
  };

  const removeDocument = (type: string) => {
    setDocuments((prev) => prev.filter((d) => d.type !== type));
  };

  const getDocStatus = (type: string) => {
    return documents.find((d) => d.type === type)?.status || null;
  };

  const allRequiredUploaded = requiredDocs
    .filter((d) => d.required)
    .every((d) => getDocStatus(d.type) === "uploaded" || getDocStatus(d.type) === "approved");

  const handleSubmit = () => {
    setCurrentStep("review");
    setTimeout(() => {
      setDocuments((prev) =>
        prev.map((d) => ({ ...d, status: "approved" as DocumentStatus }))
      );
      setCurrentStep("verified");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="lawyer" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-zameel-navy">التحقق من الهوية</h1>
          <p className="text-muted-foreground">
            ارفع مستنداتك للحصول على شارة &quot;موثق&quot; وزيدة فرصك
          </p>
        </div>

        {/* Progress Steps */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between relative">
              <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted" />
              <div
                className="absolute top-5 right-0 h-0.5 bg-zameel-teal transition-all duration-500"
                style={{
                  width:
                    currentStep === "upload"
                      ? "0%"
                      : currentStep === "review"
                        ? "50%"
                        : "100%",
                }}
              />
              {steps.map((step, i) => {
                const isActive =
                  (currentStep === "upload" && i === 0) ||
                  (currentStep === "review" && i <= 1) ||
                  (currentStep === "verified");
                const isComplete =
                  (currentStep === "review" && i === 0) ||
                  currentStep === "verified";
                return (
                  <div key={step.key} className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                        isComplete
                          ? "bg-green-500 border-green-500 text-white"
                          : isActive
                            ? "bg-zameel-teal border-zameel-teal text-white"
                            : "bg-background border-muted text-muted-foreground"
                      }`}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <step.icon className="w-5 h-5" />
                      )}
                    </div>
                    <span
                      className={`text-xs mt-2 font-medium ${
                        isActive || isComplete ? "text-zameel-navy" : "text-muted-foreground"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {currentStep === "verified" && (
          <Card className="mb-6 border-green-200 bg-green-50 dark:bg-green-900/10">
            <CardContent className="p-6 text-center">
              <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-500" />
              <h2 className="text-xl font-bold text-green-800 dark:text-green-200 mb-2">
                تم التحقق من حسابك بنجاح
              </h2>
              <p className="text-sm text-green-600 dark:text-green-300">
                حسابك الآن موثق ويظهر ب شارة التحقق
              </p>
              <Badge className="mt-4 bg-green-500 text-white px-4 py-1">
                <CheckCircle2 className="w-4 h-4 ml-1" /> موثق
              </Badge>
            </CardContent>
          </Card>
        )}

        {currentStep === "review" && (
          <Card className="mb-6 border-blue-200 bg-blue-50 dark:bg-blue-900/10">
            <CardContent className="p-6 text-center">
              <Loader2 className="w-12 h-12 mx-auto mb-4 text-blue-500 animate-spin" />
              <h2 className="text-lg font-bold text-blue-800 dark:text-blue-200 mb-2">
                جارٍ مراجعة مستنداتك
              </h2>
              <p className="text-sm text-blue-600 dark:text-blue-300">
               عادةً تستغرق المراجعة 24-48 ساعة. سنرسل لك إشعاراً عند الانتهاء.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Upload Documents */}
        {currentStep === "upload" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {requiredDocs.map((doc) => {
              const status = getDocStatus(doc.type);
              return (
                <Card
                  key={doc.type}
                  className={`relative transition-colors ${
                    status === "approved"
                      ? "border-green-300 bg-green-50/50"
                      : status === "uploaded"
                        ? "border-blue-300 bg-blue-50/50"
                        : status === "rejected"
                          ? "border-red-300 bg-red-50/50"
                          : ""
                  }`}
                >
                  <CardContent className="p-4">
                    {status === "approved" && (
                      <Badge className="absolute top-3 left-3 bg-green-500 text-white text-[10px]">
                        <CheckCircle2 className="w-3 h-3 ml-1" /> معتمد
                      </Badge>
                    )}
                    {status === "uploaded" && (
                      <Badge className="absolute top-3 left-3 bg-blue-500 text-white text-[10px]">
                        <Clock className="w-3 h-3 ml-1" /> قيد المراجعة
                      </Badge>
                    )}
                    {status === "rejected" && (
                      <Badge className="absolute top-3 left-3 bg-red-500 text-white text-[10px]">
                        <X className="w-3 h-3 ml-1" /> مرفوض
                      </Badge>
                    )}

                    <div className="mb-3">
                      <FileText className="w-8 h-8 text-zameel-teal mb-2" />
                      <h3 className="font-bold text-sm">{doc.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{doc.description}</p>
                      {!doc.required && (
                        <Badge variant="outline" className="text-[10px] mt-2">
                          اختياري
                        </Badge>
                      )}
                    </div>

                    {status === null || status === "rejected" ? (
                      <Button
                        size="sm"
                        className="w-full bg-zameel-teal hover:bg-zameel-teal/90"
                        onClick={() => handleUpload(doc.type)}
                        disabled={uploadingType === doc.type}
                      >
                        {uploadingType === doc.type ? (
                          <>
                            <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                            جارٍ الرفع...
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 ml-2" />
                            رفع الملف
                          </>
                        )}
                      </Button>
                    ) : status === "uploaded" ? (
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="flex-1" disabled>
                          <Eye className="w-4 h-4 ml-1" />
                          معاينة
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => removeDocument(doc.type)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        تم الاعتماد
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Submit Button */}
        {currentStep === "upload" && (
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">تأكد من وضوح المستندات</p>
                  <p className="text-xs text-muted-foreground">
                    يجب أن تكون الصورة واضحة ومقروءة وليست منتهية الصلاحية
                  </p>
                </div>
              </div>
              <Button
                className="bg-zameel-teal hover:bg-zameel-teal/90"
                disabled={!allRequiredUploaded}
                onClick={handleSubmit}
              >
                <Shield className="w-4 h-4 ml-2" />
                إرسال طلب التحقق
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
