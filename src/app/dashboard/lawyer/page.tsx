"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import {
  User,
  Briefcase,
  FileText,
  Heart,
  MessageSquare,
  Bell,
  TrendingUp,
  Eye,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Plus,
  Settings,
  Shield,
} from "lucide-react";

// Mock data
const stats = [
  { label: "ملف الشخصي", value: "75%", icon: User, color: "text-blue-600", bgColor: "bg-blue-100" },
  { label: "طلباتي النشطة", value: "5", icon: FileText, color: "text-green-600", bgColor: "bg-green-100" },
  { label: "المحفوظات", value: "12", icon: Heart, color: "text-pink-600", bgColor: "bg-pink-100" },
  { label: "مشاهدات الملف", value: "234", icon: Eye, color: "text-purple-600", bgColor: "bg-purple-100" },
];

const recentApplications = [
  {
    id: "1",
    title: "محامي متدرب - قسم العقود التجارية",
    officeName: "مكتب أحمد محمود",
    status: "VIEWED",
    appliedAt: "منذ يومين",
  },
  {
    id: "2",
    title: "تغطية جلسات - محاكم الجيزة",
    officeName: "شركة المستقبل القانوني",
    status: "SUBMITTED",
    appliedAt: "منذ 3 أيام",
  },
  {
    id: "3",
    title: "باحث قانوني - بدوام جزئي",
    officeName: "مركز الدراسات",
    status: "SHORTLISTED",
    appliedAt: "منذ أسبوع",
  },
];

const contactRequests = [
  {
    id: "1",
    officeName: "مكتب الشركاء القانونيين",
    opportunityTitle: "محامي تحكيم دولي",
    message: "نرغب في التواصل معك بخصوص فرصة...",
    receivedAt: "منذ ساعتين",
  },
  {
    id: "2",
    officeName: "المجموعة التجارية",
    opportunityTitle: "صائغ عقود",
    message: "ملفك أعجبنا ونود مراجعة سيرتك...",
    receivedAt: "منذ يوم",
  },
];

const notifications = [
  {
    id: "1",
    title: "تمت مشاهدة طلبك",
    content: "مكتب أحمد محمود شاهد طلبك على وظيفة محامي متدرب",
    time: "منذ ساعتين",
    unread: true,
  },
  {
    id: "2",
    title: "فرصة جديدة مطابقة",
    content: "فرصة جديدة في مجال التحكيم الدولي قد تناسب مهاراتك",
    time: "منذ 5 ساعات",
    unread: true,
  },
  {
    id: "3",
    title: "طلب تواصل جديد",
    content: "مكتب الشركاء أرسل طلب تواصل إليك",
    time: "منذ يوم",
    unread: false,
  },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "SUBMITTED":
      return <Badge variant="secondary">قيد المراجعة</Badge>;
    case "VIEWED":
      return <Badge className="bg-blue-100 text-blue-700">تمت المشاهدة</Badge>;
    case "SHORTLISTED":
      return <Badge className="bg-yellow-100 text-yellow-700">في القائمة المختصرة</Badge>;
    case "CONTACT_REQUESTED":
      return <Badge className="bg-purple-100 text-purple-700">طلب تواصل</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
};

export default function LawyerDashboardPage() {
  const profileCompletion = 75;

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="lawyer" />
      
      {/* Main Content */}
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">مرحباً، أحمد 👋</h1>
            <p className="text-muted-foreground">إليك ملخص حسابك وآخر التحديثات</p>
          </div>
          <Link href="/dashboard/lawyer/profile">
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 ml-1" />
              إعدادات
            </Button>
          </Link>
        </div>

        {/* Profile Completion Banner */}
        <Card className="mb-6 border-zameel-gold/30 bg-gradient-to-r from-zameel-gold/5 to-transparent">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-zameel-gold/20 flex items-center justify-center shrink-0">
              <User className="w-6 h-6 text-zameel-gold" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-sm">اكمال الملف الشخصي</span>
                <span className="text-zameel-gold font-bold">{profileCompletion}%</span>
              </div>
              <Progress value={profileCompletion} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                أكمل ملفك لزيادة فرصك في الحصول على وظائف
              </p>
            </div>
            <Link href="/dashboard/lawyer/profile">
              <Button size="sm" className="bg-zameel-gold hover:bg-zameel-gold/90 text-zameel-navy shrink-0">
                أكمل الآن
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Verification Banner */}
        <Card className="mb-6 border-orange-200 bg-orange-50 dark:bg-orange-900/10">
          <CardContent className="p-4 flex items-center gap-4">
            <Shield className="w-10 h-10 text-orange-500 shrink-0" />
            <div className="flex-1">
              <p className="font-bold text-sm text-orange-800 dark:text-orange-200">
                تحقق من هويتك
              </p>
              <p className="text-xs text-orange-600 dark:text-orange-300">
                ارفع صورة كارنيه النقابة للحصول على شارة "موثق"
              </p>
            </div>
            <Link href="/dashboard/lawyer/verification">
              <Button size="sm" variant="outline" className="shrink-0 border-orange-300 text-orange-700 hover:bg-orange-100">
                تحقق الآن
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center mb-3`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <p className="text-2xl font-bold text-zameel-navy">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Applications */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">آخر الطلبات</CardTitle>
                <Link href="/dashboard/lawyer/applications">
                  <Button variant="ghost" size="sm" className="text-zameel-teal">
                    عرض الكل
                    <ArrowLeft className="w-4 h-4 mr-1" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentApplications.map((app) => (
                  <Link
                    key={app.id}
                    href={`/opportunities/${app.id}`}
                    className="block p-3 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="font-medium text-sm line-clamp-1">{app.title}</h4>
                      {getStatusBadge(app.status)}
                    </div>
                    <p className="text-xs text-muted-foreground">{app.officeName}</p>
                    <p className="text-xs text-muted-foreground mt-1">{app.appliedAt}</p>
                  </Link>
                ))}
                
                {recentApplications.length === 0 && (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <p className="text-muted-foreground text-sm">لم تقدم على أي فرصة بعد</p>
                    <Link href="/opportunities">
                      <Button size="sm" className="mt-3 bg-zameel-teal">
                        تصفح الفرص
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Contact Requests */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">طلبات التواصل</CardTitle>
                <Link href="/dashboard/lawyer/contacts">
                  <Button variant="ghost" size="sm" className="text-zameel-teal">
                    عرض الكل
                    <ArrowLeft className="w-4 h-4 mr-1" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {contactRequests.map((request) => (
                  <div key={request.id} className="p-3 rounded-lg border hover:border-zameel-teal/30 transition-colors">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="font-medium text-sm">{request.officeName}</h4>
                      <Badge variant="outline" className="text-[10px]">جديد</Badge>
                    </div>
                    <p className="text-xs text-zameel-teal font-medium mb-1">{request.opportunityTitle}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{request.message}</p>
                    <p className="text-xs text-muted-foreground mt-2">{request.receivedAt}</p>
                    
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs h-8">
                        قبول
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 text-xs h-8">
                        رفض
                      </Button>
                    </div>
                  </div>
                ))}
                
                {contactRequests.length === 0 && (
                  <div className="text-center py-8">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                    <p className="text-muted-foreground text-sm">لا توجد طلبات تواصل حالياً</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  الإشعارات
                  <Badge variant="destructive" className="text-[10px] px-1.5">3</Badge>
                </CardTitle>
                <Link href="/dashboard/lawyer/notifications">
                  <Button variant="ghost" size="sm" className="text-zameel-teal">
                    عرض الكل
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {notifications.slice(0, 4).map((notif) => (
                  <div 
                    key={notif.id}
                    className={`p-3 rounded-lg transition-colors ${notif.unread ? 'bg-zameel-teal/5' : ''}`}
                  >
                    <div className="flex items-start gap-2">
                      {notif.unread && <div className="w-2 h-2 rounded-full bg-zameel-teal shrink-0 mt-1.5" />}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${notif.unread ? 'font-medium' : ''}`}>{notif.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{notif.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">{notif.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">إجراءات سريعة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Link href="/opportunities" className="block p-3 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/50 transition-all">
                  <div className="flex items-center gap-3">
                    <Briefcase className="w-5 h-5 text-zameel-teal" />
                    <div>
                      <p className="font-medium text-sm">تصفح الفرص</p>
                      <p className="text-xs text-muted-foreground">+15 فرصة جديدة هذا الأسبوع</p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                  </div>
                </Link>
                
                <Link href="/dashboard/lawyer/profile" className="block p-3 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/50 transition-all">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-blue-500" />
                    <div>
                      <p className="font-medium text-sm">تحديث الملف</p>
                      <p className="text-xs text-muted-foreground">أضف خبرات أو مهارات جديدة</p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                  </div>
                </Link>
                
                <Link href="/dashboard/lawyer/saved" className="block p-3 rounded-lg border hover:border-zameel-teal/30 hover:bg-muted/50 transition-all">
                  <div className="flex items-center gap-3">
                    <Heart className="w-5 h-5 text-pink-500" />
                    <div>
                      <p className="font-medium text-sm">المحفوظات</p>
                      <p className="text-xs text-muted-foreground">12 فرصة محفوظة</p>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-muted-foreground mr-auto" />
                  </div>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
