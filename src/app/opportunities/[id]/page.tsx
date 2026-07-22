"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  MapPin,
  Briefcase,
  Clock,
  Calendar,
  Users,
  Building2,
  ChevronLeft,
  AlertCircle,
  Shield,
  Send,
} from "lucide-react";
import { ApiError, apiFetch, formatDate } from "@/lib/client-api";
import { COMPENSATION_TYPE_LABELS, OPPORTUNITY_TYPE_LABELS, WORK_MODE_LABELS, BAR_DEGREE_LABELS } from "@/lib/zameel-labels";
import { getCurrentUser } from "@/lib/auth-client";

interface OpportunityData {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  workMode: string;
  requiredBarDegree: string | null;
  minimumExperience: number | null;
  compensationType: string;
  compensationMin: number | null;
  compensationMax: number | null;
  currency: string;
  applicationDeadline: string | null;
  startDate: string | null;
  workingHours: string | null;
  openingsCount: number;
  isUrgent: boolean;
  isFeatured: boolean;
  viewsCount: number;
  office: { id: string; name: string; logoUrl: string | null; slug: string };
  governorate: { name: string } | null;
  city: { name: string } | null;
  practiceAreas: { practiceArea: { id: string; name: string } }[];
  skills: { skill: { id: string; name: string } }[];
  questions: { id: string; question: string; isRequired: boolean; order: number }[];
  _count: { applications: number };
}

export default function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [opp, setOpp] = useState<OpportunityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentUser, setCurrentUser] = useState<{ id: string; role: string } | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState("");
  const [submitOk, setSubmitOk] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [oppResult, user] = await Promise.all([
        apiFetch<OpportunityData>(`/api/opportunities/${id}`, {}, false),
        getCurrentUser().catch(() => null),
      ]);
      setOpp(oppResult.data ?? null);
      setCurrentUser(user);
    } catch (v) {
      setError(v instanceof ApiError ? v.message : "تعذر تحميل تفاصيل الفرصة");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function submitApplication() {
    setSubmitting(true);
    setSubmitMsg("");
    setSubmitOk(false);
    try {
      const answerPayload = Object.entries(answers)
        .filter(([, v]) => v.trim())
        .map(([questionId, answer]) => ({ questionId, answer: answer.trim() }));
      await apiFetch("/api/applications", {
        method: "POST",
        body: JSON.stringify({ opportunityId: id, coverLetter: coverLetter.trim() || null, answers: answerPayload }),
      });
      setSubmitOk(true);
      setSubmitMsg("تم إرسال طلبك بنجاح!");
      setShowForm(false);
    } catch (v) {
      setSubmitMsg(v instanceof ApiError ? v.message : "تعذر إرسال الطلب");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">جاري تحميل التفاصيل...</p>
      </div>
    );
  }

  if (error || !opp) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <p className="text-lg font-bold text-destructive">{error || "الفرصة غير موجودة"}</p>
        <Link href="/opportunities" className="text-sm text-zameel-teal underline">العودة للفرص</Link>
      </div>
    );
  }

  const location = opp.city?.name ?? opp.governorate?.name ?? "غير محدد";
  const hasDeadline = Boolean(opp.applicationDeadline);
  const deadlinePast = hasDeadline && new Date(opp.applicationDeadline!) < new Date();
  const isLawyer = currentUser && ["LAW_STUDENT", "LAW_GRADUATE", "TRAINEE_LAWYER", "REGISTERED_LAWYER"].includes(currentUser.role);

  return (
    <div className="min-h-screen bg-background">
      <section className="border-b bg-zameel-sand/50">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-zameel-teal">الرئيسية</Link>
            <ChevronLeft className="h-4 w-4" />
            <Link href="/opportunities" className="hover:text-zameel-teal">فرص العمل</Link>
            <ChevronLeft className="h-4 w-4" />
            <span className="max-w-xs truncate font-medium text-foreground">{opp.title}</span>
          </nav>
        </div>
      </section>

      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card>
                <CardContent className="p-6">
                  {opp.isFeatured && <Badge className="mb-4 bg-zameel-gold text-zameel-navy">فرصة مميزة</Badge>}
                  <h1 className="mb-4 text-2xl font-bold text-zameel-navy md:text-3xl">{opp.title}</h1>
                  <div className="mb-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{opp.office.name}</span>
                    <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{location}</span>
                  </div>
                  <div className="mb-6 flex flex-wrap gap-2">
                    <Badge variant="secondary" className="bg-green-100 px-3 py-1 text-green-700">{OPPORTUNITY_TYPE_LABELS[opp.type] ?? opp.type}</Badge>
                    <Badge variant="outline" className="px-3 py-1">{WORK_MODE_LABELS[opp.workMode] ?? opp.workMode}</Badge>
                    {opp.practiceAreas.map((pa) => <Badge key={pa.practiceArea.id} variant="outline" className="px-3 py-1">{pa.practiceArea.name}</Badge>)}
                  </div>
                  <Separator />
                  <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
                    <div className="rounded-lg bg-muted/50 p-3 text-center">
                      <Briefcase className="mx-auto mb-1 h-5 w-5 text-zameel-teal" />
                      <p className="text-sm font-medium">{opp.compensationMin != null ? `${opp.compensationMin.toLocaleString("ar-EG")}${opp.compensationMax ? ` – ${opp.compensationMax.toLocaleString("ar-EG")}` : ""} ${opp.currency}` : COMPENSATION_TYPE_LABELS[opp.compensationType] ?? opp.compensationType}</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3 text-center">
                      <Calendar className="mx-auto mb-1 h-5 w-5 text-zameel-teal" />
                      <p className="text-sm font-medium">{formatDate(opp.applicationDeadline)}</p>
                      <p className="text-xs text-muted-foreground">آخر موعد</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-3 text-center">
                      <Users className="mx-auto mb-1 h-5 w-5 text-zameel-teal" />
                      <p className="text-sm font-medium">{opp._count.applications}</p>
                      <p className="text-xs text-muted-foreground">متقدم</p>
                    </div>
                    {opp.workingHours && (
                      <div className="rounded-lg bg-muted/50 p-3 text-center">
                        <Clock className="mx-auto mb-1 h-5 w-5 text-zameel-teal" />
                        <p className="text-sm font-medium">{opp.workingHours}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>وصف الفرصة</CardTitle></CardHeader>
                <CardContent>
                  <div className="whitespace-pre-line text-sm leading-7 text-foreground/80">{opp.description}</div>
                </CardContent>
              </Card>

              {opp.requiredBarDegree && (
                <Card>
                  <CardHeader><CardTitle>الدرجة المطلوبة</CardTitle></CardHeader>
                  <CardContent>
                    <p className="text-sm">{BAR_DEGREE_LABELS[opp.requiredBarDegree] ?? opp.requiredBarDegree}</p>
                  </CardContent>
                </Card>
              )}

              {opp.skills.length > 0 && (
                <Card>
                  <CardHeader><CardTitle>المهارات</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">{opp.skills.map((s) => <Badge key={s.skill.id} variant="outline">{s.skill.name}</Badge>)}</div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card className="sticky top-20">
                <CardContent className="p-6">
                  <div className="mb-6 text-center">
                    <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-zameel-teal to-zameel-navy text-2xl font-bold text-white">
                      {opp.office.name.charAt(0)}
                    </div>
                    <h3 className="text-lg font-bold">{opp.office.name}</h3>
                  </div>

                  <Separator />

                  <div className="mt-6 space-y-3">
                    {!showForm && !submitOk && isLawyer && opp.status === "PUBLISHED" && !deadlinePast && (
                      <Button onClick={() => setShowForm(true)} className="h-12 w-full bg-zameel-teal text-base font-bold text-white hover:bg-zameel-teal/90">
                        <Send className="ml-2 h-5 w-5" />تقدم الآن
                      </Button>
                    )}
                    {submitOk && <p className="rounded-lg bg-green-50 p-3 text-center text-sm font-bold text-green-700 dark:bg-green-900/20">{submitMsg}</p>}
                  </div>

                  {showForm && (
                    <div className="mt-6 rounded-lg border bg-muted/30 p-4">
                      <h4 className="mb-4 font-bold">أرسل طلبك</h4>
                      <div className="space-y-4">
                        <div>
                          <label className="mb-2 block text-sm font-medium">رسالة تغطية (اختياري)</label>
                          <Textarea placeholder="لماذا أنت مناسب لهذه الفرصة..." value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={4} />
                        </div>
                        {opp.questions.map((q) => (
                          <div key={q.id}>
                            <label className="mb-2 block text-sm font-medium">{q.question}{q.isRequired && <span className="mr-1 text-red-500">*</span>}</label>
                            <input
                              required={q.isRequired}
                              value={answers[q.id] ?? ""}
                              onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                              className="h-11 w-full rounded-xl border bg-background px-3"
                            />
                          </div>
                        ))}
                        <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-sm text-muted-foreground dark:bg-blue-900/20">
                          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
                          <span>بيانات التواصل لن تُكشف إلا بعد موافقة المكتب.</span>
                        </div>
                        {submitMsg && !submitOk && <p className="text-sm font-semibold text-red-600">{submitMsg}</p>}
                        <div className="flex gap-3">
                          <Button onClick={() => void submitApplication()} disabled={submitting} className="flex-1 bg-zameel-teal text-white hover:bg-zameel-teal/90">
                            {submitting ? "جارٍ الإرسال..." : "إرسال الطلب"}
                          </Button>
                          <Button variant="outline" onClick={() => { setShowForm(false); setSubmitMsg(""); }}>إلغاء</Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <Separator className="my-6" />
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">نوع الوظيفة</span><span className="font-medium">{OPPORTUNITY_TYPE_LABELS[opp.type] ?? opp.type}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">الموقع</span><span className="font-medium">{location}</span></div>
                    {opp.minimumExperience != null && opp.minimumExperience > 0 && (
                      <div className="flex justify-between"><span className="text-muted-foreground">الخبرة المطلوبة</span><span className="font-medium">{opp.minimumExperience}+ سنوات</span></div>
                    )}
                    {hasDeadline && (
                      <div className="flex justify-between"><span className="text-muted-foreground">آخر موعد</span><span className={`font-medium ${deadlinePast ? "text-red-600" : "text-orange-600"}`}>{formatDate(opp.applicationDeadline)}</span></div>
                    )}
                  </div>

                  <Separator className="my-6" />
                  <div className="rounded-lg bg-amber-50 p-4 dark:bg-amber-900/20">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                      <div className="text-sm text-amber-800 dark:text-amber-200">
                        <p className="mb-1 font-bold">تنبيه أمان</p>
                        <ul className="space-y-1 text-xs">
                          <li>• لا ترسل أموالاً لأي سبب</li>
                          <li>• تحقق من هوية المكتب قبل المقابلة</li>
                          <li>• استخدم نظام التواصل الآمن في المنصة</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
