/**
 * Notification System Component
 * نظام الإشعارات المتقدم
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bell,
  Check,
  CheckCheck,
  User,
  Briefcase,
  MessageSquare,
  Star,
  AlertCircle,
  Calendar,
  CreditCard,
  Shield,
  ExternalLink,
  Trash2,
  Settings,
} from "lucide-react";

export interface Notification {
  id: string;
  type: 'application_update' | 'new_opportunity' | 'contact_request' | 
        'system_announcement' | 'verification_status' | 'subscription_update' |
        'payment_received' | 'report_action' | 'consultation_message' | 
        'review_received' | 'reminder';
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
  actionText?: string;
  icon?: React.ReactNode;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

const mockNotifications: Notification[] = [
  {
    id: "notif-1",
    type: "application_update",
    title: "تم تحديث حالة طلبك",
    body: "قام مكتب النخبة القانونية بمراجعة طلبك لوظيفة محامي متدرب",
    isRead: false,
    createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
    link: "/dashboard/applications/1",
    actionText: "عرض الطلب",
    priority: "high",
  },
  {
    id: "notif-2",
    type: "consultation_message",
    title: "رسالة جديدة من المحامي أحمد",
    body: "أحمد محمود: مرحباً، لقد راجعت ملفك وأستعد لمناقشة التفاصيل",
    isRead: false,
    createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
    link: "/dashboard/consultations/1",
    actionText: "الرد على الرسالة",
    priority: "medium",
  },
  {
    id: "notif-3",
    type: "new_opportunity",
    title: "فرصة جديدة مطابقة لملفك",
    body: "تم نشر وظيفة جديدة: محامي قسم التحكيم - مكتب المستقبل القانوني",
    isRead: false,
    createdAt: new Date(Date.now() - 30 * 60000).toISOString(),
    link: "/opportunities/123",
    actionText: "تقدم الآن",
    priority: "high",
  },
  {
    id: "notif-4",
    type: "payment_received",
    title: "تم استلام دفعة جديدة",
    body: "تم استلام مبلغ 250 ج.م من استشارة مع عميل جديد",
    isRead: true,
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    link: "/dashboard/payments",
    actionText: "عرض التفاصيل",
    priority: "medium",
  },
  {
    id: "notif-5",
    type: "verification_status",
    title: "تم قبول طلب التوثيق",
    body: "تهانينا! تم توثيق حسابك كمحامي مرخص. يمكنك الآن الوصول لجميع الميزات.",
    isRead: true,
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    link: "/dashboard/profile",
    priority: "urgent",
  },
  {
    id: "notif-6",
    type: "contact_request",
    title: "طلب تواصل جديد",
    body: "شركة القانون الدولية يرغب في التواصل معك بخصوص فرصة عمل",
    isRead: true,
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    link: "/dashboard/messages",
    actionText: "قبول/رفض",
    priority: "low",
  },
  {
    id: "notif-7",
    type: "subscription_update",
    title: "تجديد الاشتراك",
    value: "اشتراكك Pro سينته خلال 3 أيام. جدد الآن للحفاظ على مميزاتك.",
    isRead: true,
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
    link: "/pricing",
    actionText: "تجديد الآن",
    priority: "low",
  },
  {
    id: "notif-8",
    type: "system_announcement",
    title: "تحديث جديد في المنصة",
    body: "أضفنا ميزة البحث عبر LinkedIn! جربها الآن في صفحة البحث.",
    isRead: true,
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    link: "/#linkedin-search",
    priority: "low",
  },
];

const notificationIcons: Record<Notification['type'], React.ReactNode> = {
  application_update: <Briefcase className="h-4 w-4 text-blue-500" />,
  new_opportunity: <Star className="h-4 w-4 text-yellow-500" />,
  contact_request: <User className="h-4 w-4 text-green-500" />,
  system_announcement: <AlertCircle className="h-4 w-4 text-purple-500" />,
  verification_status: <Shield className="h-4 w-4 text-emerald-500" />,
  subscription_update: <CreditCard className="h-4 w-4 text-orange-500" />,
  payment_received: <CreditCard className="h-4 w-4 text-green-500" />,
  report_action: <AlertCircle className="h-4 w-4 text-red-500" />,
  consultation_message: <MessageSquare className="h-4 w-4 text-blue-500" />,
  review_received: <Star className="h-4 w-4 text-amber-500" />,
  reminder: <Calendar className="h-4 w-4 text-gray-500" />,
};

const priorityColors: Record<string, string> = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};

function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'الآن';
  if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
  if (diffHours < 24) return `منذ ${diffHours} ساعة`;
  if (diffDays < 7) return `منذ ${diffDays} يوم`;
  return date.toLocaleDateString('ar-EG');
}

interface NotificationBellProps {
  className?: string;
}

export function NotificationBell({ className }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className={`relative ${className || ''}`}>
          <Bell className={`h-5 w-5 ${unreadCount > 0 ? 'text-primary animate-pulse' : 'text-muted-foreground'}`} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 p-0">
        {/* Header */}
        <DropdownMenuLabel className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span className="font-semibold">الإشعارات</span>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="bg-primary text-primary-foreground">
                {unreadCount} جديد
              </Badge>
            )}
          </div>
          <div className="flex gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="h-auto p-1 text-xs"
              >
                <CheckCheck className="h-4 w-4 ml-1" />
                قراءة الكل
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-1 text-xs"
              asChild
            >
              <a href="/dashboard/settings/notifications">
                <Settings className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </DropdownMenuLabel>

        {/* Notifications List */}
        <div className="max-h-[400px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p>لا توجد إشعارات</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className={`p-4 cursor-pointer flex items-start gap-3 border-b last:border-b-0 ${
                  !notification.isRead ? 'bg-primary/5' : ''
                }`}
                onSelect={(e) => e.preventDefault()}
              >
                {/* Icon */}
                <div className={`mt-0.5 shrink-0 ${
                  !notification.isRead ? 'bg-primary/10' : 'bg-muted'
                } rounded-full p-2`}>
                  {notificationIcons[notification.type]}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm leading-tight ${
                      !notification.isRead ? 'font-semibold' : ''
                    }`}>
                      {notification.title}
                    </p>
                    <div className="flex items-center gap-1 shrink-0">
                      {notification.priority && notification.priority !== 'low' && (
                        <Badge 
                          variant="secondary" 
                          className={`text-[10px] px-1.5 py-0 ${priorityColors[notification.priority]}`}
                        >
                          {notification.priority === 'urgent' ? 'عاجل' :
                           notification.priority === 'high' ? 'مهم' : 'متوسط'}
                        </Badge>
                      )}
                      {!notification.isRead && (
                        <span className="w-2 h-2 rounded-full bg-primary" />
                      )}
                    </div>
                  </div>
                  
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {notification.body}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-muted-foreground">
                      {timeAgo(notification.createdAt)}
                    </span>
                    
                    <div className="flex items-center gap-1">
                      {notification.actionText && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-auto p-1 text-xs text-primary hover:bg-primary/10"
                          onClick={() => {
                            markAsRead(notification.id);
                            setIsOpen(false);
                          }}
                          asChild
                        >
                          <a href={notification.link}>
                            {notification.actionText}
                            <ExternalLink className="h-3 w-3 mr-1" />
                          </a>
                        </Button>
                      )}
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-1 text-xs text-muted-foreground hover:text-destructive"
                        onClick={() => deleteNotification(notification.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="p-3 justify-center" asChild>
              <a href="/dashboard/notifications" className="text-sm text-primary font-medium">
                عرض جميع الإشعارات
                <ExternalLink className="h-4 w-4 mr-1 inline" />
              </a>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Toast notification helper
export function showToast(
  type: 'success' | 'error' | 'info' | 'warning',
  message: string,
  duration?: number
): void {
  // This would integrate with sonner or similar toast library
  console.log(`[${type.toUpperCase()}] ${message}`);
  
  // Custom event for app-wide notifications
  window.dispatchEvent(new CustomEvent('zameel-notification', {
    detail: { type, message, duration }
  }));
}
