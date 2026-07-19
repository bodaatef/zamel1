"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import {
  Menu,
  Scale,
  ChevronDown,
  User,
  Building2,
  Bell,
  Video,
} from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationSystem";
import { ChatSystem } from "@/components/chat/ChatSystem";
import { ThemeToggle } from "@/components/ThemeToggle";

const navigation = [
  {
    name: "الرئيسية",
    href: "/",
  },
  {
    name: "فرص العمل",
    href: "/opportunities",
    badge: "15+ فرصة",
  },
  {
    name: "استشارات قانونية",
    href: "/#consultations",
    badge: "مباشر",
    icon: Video,
  },
  {
    name: "للمحامين",
    href: "/for-lawyers",
  },
  {
    name: "للمكاتب",
    href: "/for-offices",
  },
  {
    name: "كيف يعمل",
    href: "/how-it-works",
  },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
    <header className="sticky top-0 z-50 w-full glass-effect border-b border-border/50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-zameel-teal to-zameel-navy rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
              <Scale className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-zameel-navy dark:text-zameel-sand">
                زميل
              </span>
              <span className="text-xs text-zameel-teal font-medium -mt-1">
                Zameel
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="px-4 py-2 text-sm font-medium text-foreground/80 hover:text-zameel-teal hover:bg-muted rounded-lg transition-colors flex items-center gap-1"
              >
                {item.name}
                {item.badge && (
                  <Badge variant="secondary" className="text-xs mr-1">
                    {item.badge}
                  </Badge>
                )}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Theme Toggle */}
            <ThemeToggle />
            
            {/* Notifications */}
            <NotificationBell />
            
            {/* Auth Buttons */}
            <Link href="/auth/login">
              <Button variant="ghost" className="font-medium">
                تسجيل الدخول
              </Button>
            </Link>
            
            <Link href="/auth/register">
              <Button className="bg-zameel-teal hover:bg-zameel-teal/90 text-white font-medium">
                ابدأ مجاناً
              </Button>
            </Link>
          </div>

          {/* Mobile Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px]">
              <SheetTitle className="sr-only">القائمة الرئيسية</SheetTitle>
              <div className="flex flex-col h-full">
                {/* Mobile Logo */}
                <Link 
                  href="/" 
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 mb-8 pb-4 border-b"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-zameel-teal to-zameel-navy rounded-xl flex items-center justify-center">
                    <Scale className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xl font-bold text-zameel-navy">زميل</span>
                </Link>

                {/* Mobile Navigation */}
                <nav className="flex flex-col gap-2 flex-1">
                  {navigation.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="px-4 py-3 text-base font-medium text-foreground hover:text-zameel-teal hover:bg-muted rounded-lg transition-colors flex items-center justify-between"
                    >
                      {item.name}
                      {item.badge && (
                        <Badge variant="secondary" className="text-xs">
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  ))}
                </nav>

                {/* Mobile Actions */}
                <div className="flex flex-col gap-3 pt-4 border-t">
                  <Link href="/for-lawyers" onClick={() => setIsOpen(false)}>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <User className="h-4 w-4" />
                      أنا محامٍ
                    </Button>
                  </Link>
                  <Link href="/for-offices" onClick={() => setIsOpen(false)}>
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Building2 className="h-4 w-4" />
                      أنا مكتب محاماة
                    </Button>
                  </Link>
                  <Link href="/auth/register" onClick={() => setIsOpen(false)}>
                    <Button className="w-full bg-zameel-teal hover:bg-zameel-teal/90 text-white">
                      سجّل الآن مجاناً
                    </Button>
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>

    {/* Chat System (Floating) */}
    <ChatSystem />
    </>
  );
}
