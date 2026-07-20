"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  MessageSquare,
  Send,
  Inbox,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  Mail,
  Loader2,
} from "lucide-react";

type ContactStatus = "PENDING" | "ACCEPTED" | "REJECTED";

interface ContactRequest {
  id: string;
  type: "received" | "sent";
  officeName: string;
  lawyerName?: string;
  opportunityTitle: string;
  message: string;
  status: ContactStatus;
  date: string;
}

const contactRequests: ContactRequest[] = [
  {
    id: "1",
    type: "received",
    officeName: "مكتب الشركاء القانونيين",
    opportunityTitle: "محامي تحكيم دولي",
    message: "نرغب في التواصل معك بخصوص فرصة التحكيم الدولي. ملفك يتناسب مع متطلباتنا ونود مناقشة التفاصيل.",
    status: "PENDING",
    date: "منذ ساعتين",
  },
  {
    id: "2",
    type: "received",
    officeName: "المجموعة التجارية",
    opportunityTitle: "صائغ عقود",
    message: "ملف أعجبنا ونود مراجعة سيرتك الذاتية بشكل أعمق. هل يمكنك التواصل معنا لتحديد موعد مقابلة؟",
    status: "ACCEPTED",
    date: "منذ يوم",
  },
  {
    id: "3",
    type: "sent",
    officeName: "هاي تك ليجال",
    opportunityTitle: "مستشار قانوني - شركات الناشئة",
    message: "أنا مهتم بالفرصة ولدي خبرة 5 سنوات في قانون الشركات. أرجو مراجعة ملفي.",
    status: "PENDING",
    date: "منذ 3 أيام",
  },
  {
    id: "4",
    type: "sent",
    officeName: "مكتب العدالة الدولية",
    opportunityTitle: "محامي استئناف",
    message: "أود التقدم لهذه الفرصة ولدي خبرة سابقة في المحاكم الدولية.",
    status: "ACCEPTED",
    date: "منذ أسبوع",
  },
  {
    id: "5",
    type: "received",
    officeName: "مركز الدراسات القانونية",
    opportunityTitle: "باحث قانوني",
    message: "نبحث عن باحث قانوني بدوام جزئي. هل أنت متاح للعمل الجزئي؟",
    status: "REJECTED",
    date: "منذ أسبوعين",
  },
];

const statusConfig: Record<ContactStatus, { label: string; className: string; icon: React.ReactNode }> = {
  PENDING: {
    label: "قيد الانتظار",
    className: "bg-yellow-100 text-yellow-700",
    icon: <Clock className="w-3 h-3" />,
  },
  ACCEPTED: {
    label: "مقبول",
    className: "bg-green-100 text-green-700",
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  REJECTED: {
    label: "مرفوض",
    className: "bg-red-100 text-red-700",
    icon: <XCircle className="w-3 h-3" />,
  },
};

export default function LawyerContactsPage() {
  const [activeTab, setActiveTab] = useState<"all" | "received" | "sent">("all");
  const [requests, setRequests] = useState(contactRequests);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const filtered = requests.filter(
    (r) => activeTab === "all" || r.type === activeTab
  );

  const receivedCount = requests.filter((r) => r.type === "received").length;
  const sentCount = requests.filter((r) => r.type === "sent").length;
  const pendingCount = requests.filter((r) => r.status === "PENDING").length;

  const handleAccept = (id: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "ACCEPTED" as ContactStatus } : r))
    );
  };

  const handleReject = (id: string) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "REJECTED" as ContactStatus } : r))
    );
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="lawyer" />

      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-zameel-navy">طلبات التواصل</h1>
          <p className="text-muted-foreground">
            تواصلك مع المكاتب والمكاتب تواصلك ({requests.length})
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-2">
                <Inbox className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-2xl font-bold">{receivedCount}</p>
              <p className="text-xs text-muted-foreground">طلبات مستلمة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
                <Send className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-2xl font-bold">{sentCount}</p>
              <p className="text-xs text-muted-foreground">طلبات مرسلة</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-2">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <p className="text-2xl font-bold">{pendingCount}</p>
              <p className="text-xs text-muted-foreground">قيد الانتظار</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: "all" as const, label: "الكل" },
            { key: "received" as const, label: "مستلمة" },
            { key: "sent" as const, label: "مرسلة" },
          ].map((tab) => (
            <Button
              key={tab.key}
              size="sm"
              variant={activeTab === tab.key ? "default" : "outline"}
              className={activeTab === tab.key ? "bg-zameel-teal" : ""}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.key === "received" && <Inbox className="w-4 h-4 ml-1" />}
              {tab.key === "sent" && <Send className="w-4 h-4 ml-1" />}
              {tab.label}
            </Button>
          ))}
        </div>

        {/* Contact Requests List */}
        <div className="space-y-4">
          {filtered.map((request) => {
            const config = statusConfig[request.status];
            return (
              <Card
                key={request.id}
                className="hover:border-zameel-teal/30 transition-colors"
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-zameel-teal/10 flex items-center justify-center shrink-0">
                        {request.type === "received" ? (
                          <Building2 className="w-5 h-5 text-zameel-teal" />
                        ) : (
                          <User className="w-5 h-5 text-zameel-teal" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-sm">{request.officeName}</h3>
                          <Badge className={config.className}>
                            {config.icon}
                            <span className="mr-1">{config.label}</span>
                          </Badge>
                          {request.type === "received" ? (
                            <Badge variant="outline" className="text-[10px]">
                              <Inbox className="w-3 h-3 ml-1" /> مستلمة
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px]">
                              <Send className="w-3 h-3 ml-1" /> مرسلة
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-zameel-teal font-medium mt-0.5">
                          {request.opportunityTitle}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {request.date}
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground mb-3">
                    <Mail className="w-3.5 h-3.5 inline ml-1" />
                    {request.message}
                  </div>

                  {/* Actions */}
                  {request.type === "received" && request.status === "PENDING" && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 text-white"
                        onClick={() => handleAccept(request.id)}
                      >
                        <CheckCircle2 className="w-4 h-4 ml-1" />
                        قبول
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => handleReject(request.id)}
                      >
                        <XCircle className="w-4 h-4 ml-1" />
                        رفض
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setReplyingTo(replyingTo === request.id ? null : request.id);
                          setReplyText("");
                        }}
                      >
                        <MessageSquare className="w-4 h-4 ml-1" />
                        رد
                      </Button>
                    </div>
                  )}

                  {replyingTo === request.id && (
                    <div className="mt-3 space-y-2">
                      <Textarea
                        placeholder="اكتب ردك هنا..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <Button size="sm" className="bg-zameel-teal">
                          <Send className="w-4 h-4 ml-1" />
                          إرسال الرد
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setReplyingTo(null)}
                        >
                          إلغاء
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {filtered.length === 0 && (
            <Card>
              <CardContent className="p-12 text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="font-bold text-lg mb-2">لا توجد طلبات تواصل</h3>
                <p className="text-sm text-muted-foreground">
                  {activeTab === "received"
                    ? "لم تتلق أي طلبات تواصل بعد"
                    : activeTab === "sent"
                      ? "لم ترسل أي طلبات تواصل بعد"
                      : "لا توجد طلبات تواصل حالياً"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
