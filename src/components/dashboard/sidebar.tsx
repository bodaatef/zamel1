"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Scale,
  LayoutDashboard,
  User,
  FileText,
  Briefcase,
  Heart,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  Shield,
  Upload,
} from "lucide-react";

const lawyerNavItems = [
  {
    title: "لوحة التحكم",
    href: "/dashboard/lawyer",
    icon: LayoutDashboard,
  },
  {
    title: "ملفي الشخصي",
    href: "/dashboard/lawyer/profile",
    icon: User,
  },
  {
    title: "التحقق من الحساب",
    href: "/dashboard/lawyer/verification",
    icon: Shield,
    badge: "مطلوب",
  },
  {
    title: "فرص العمل",
    href: "/dashboard/lawyer/opportunities",
    icon: Briefcase,
  },
  {
    title: "طلباتي",
    href: "/dashboard/lawyer/applications",
    icon: FileText,
    badge: "3 جديدة",
  },
  {
    title: "المحفوظات",
    href: "/dashboard/lawyer/saved",
    icon: Heart,
  },
  {
    title: "طلبات التواصل",
    href: "/dashboard/lawyer/contacts",
    icon: MessageSquare,
    badge: "2 جديد",
  },
  {
    title: "الإشعارات",
    href: "/dashboard/lawyer/notifications",
    icon: Bell,
    badge: "5",
  },
  {
    title: "الإعدادات",
    href: "/dashboard/lawyer/settings",
    icon: Settings,
  },
];

const officeNavItems = [
  {
    title: "لوحة التحكم",
    href: "/dashboard/office",
    icon: LayoutDashboard,
  },
  {
    title: "ملف المكتب",
    href: "/dashboard/office/profile",
    icon: User,
  },
  {
    title: "نشر فرصة",
    href: "/dashboard/office/opportunities/new",
    icon: Upload,
  },
  {
    title: "إعلاناتي",
    href: "/dashboard/office/opportunities",
    icon: Briefcase,
    badge: "4 نشطة",
  },
  {
    title: "المتقدمون",
    href: "/dashboard/office/applicants",
    icon: FileText,
    badge: "18 جديد",
  },
  {
    title: "البحث عن مرشحين",
    href: "/dashboard/office/candidates",
    icon: User,
  },
  {
    title: "فريق العمل",
    href: "/dashboard/office/team",
    icon: User,
  },
  {
    title: "الاشتراك",
    href: "/dashboard/office/subscription",
    icon: Settings,
  },
];

const adminNavItems = [
  {
    title: "نظرة عامة",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
  },
  {
    title: "المستخدمون",
    href: "/dashboard/admin/users",
    icon: User,
  },
  {
    title: "المحامون",
    href: "/dashboard/admin/lawyers",
    icon: User,
  },
  {
    title: "المكاتب",
    href: "/dashboard/admin/offices",
    icon: Scale,
  },
  {
    title: "قائمة التحقق",
    href: "/dashboard/admin/verifications",
    icon: Shield,
    badge: "12",
  },
  {
    title: "الفرص",
    href: "/dashboard/admin/opportunities",
    icon: Briefcase,
  },
  {
    title: "البلاغات",
    href: "/dashboard/admin/reports",
    icon: FileText,
  },
  {
    title: "الاشتراكات",
    href: "/dashboard/admin/subscriptions",
    icon: Settings,
  },
  {
    title: "سجل التدقيق",
    href: "/dashboard/admin/audit-log",
    icon: FileText,
  },
  {
    title: "إعدادات المنصة",
    href: "/dashboard/admin/settings",
    icon: Settings,
  },
];

interface DashboardSidebarProps {
  type: "lawyer" | "office" | "admin";
}

export function DashboardSidebar({ type }: DashboardSidebarProps) {
  const pathname = usePathname();
  
  const navItems = type === "lawyer" ? lawyerNavItems : type === "office" ? officeNavItems : adminNavItems;
  
  const user = {
    name: type === "admin" ? "مدير النظام" : type === "lawyer" ? "أحمد محمد" : "مكتب الأفاق القانونية",
    role: type === "admin" ? "Super Admin" : type === "lawyer" ? "محامي بالاستئناف" : "صاحب المكتب",
    avatar: type === "admin" ? "م" : type === "lawyer" ? "أ" : "م",
  };

  return (
    <aside className="w-64 bg-card border-l border-border min-h-screen flex flex-col fixed right-0 top-16 bottom-0 z-40 hidden lg:flex">
      {/* User Info */}
      <div className="p-4 border-b">
        <Link 
          href={type === "lawyer" ? "/dashboard/lawyer/profile" : "/dashboard/office/profile"}
          className="flex items-center gap-3 group"
        >
          <Avatar className="w-10 h-10 bg-gradient-to-br from-zameel-teal to-zameel-navy">
            <AvatarFallback className="text-white font-bold">{user.avatar}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm truncate group-hover:text-zameel-teal transition-colors">
              {user.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">{user.role}</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors group",
                isActive
                  ? "bg-zameel-teal text-white"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon className={cn("w-5 h-5 shrink-0", isActive && "text-white")} />
              <span className="flex-1 text-right">{item.title}</span>
              {item.badge && (
                <Badge
                  variant={isActive ? "secondary" : "outline"}
                  className={cn(
                    "text-[10px] px-1.5 h-5",
                    isActive && "bg-white/20 text-white border-0"
                  )}
                >
                  {item.badge}
                </Badge>
              )}
              {isActive && <ChevronRight className="w-4 h-4 shrink-0" />}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t">
        <button
          onClick={async () => {
            try { await fetch("/api/auth", { method: "DELETE" }); } finally { window.location.href = "/auth/login"; }
          }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-right"
        >
          <LogOut className="w-5 h-5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
}

// Mobile Navigation Component
export function MobileNav({ type }: DashboardSidebarProps) {
  const pathname = usePathname();
  const navItems = type === "lawyer" ? lawyerNavItems.slice(0, 6) : officeNavItems.slice(0, 6);

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t z-50">
      <div className="flex justify-around py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 p-2 rounded-lg text-xs transition-colors",
                isActive ? "text-zameel-teal" : "text-muted-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
