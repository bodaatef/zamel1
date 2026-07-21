"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LogOut, Menu, Scale, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ThemeToggle } from '@/components/ThemeToggle';
import { dashboardPathForRole } from '@/lib/client-api';

interface CurrentUser { id: string; name: string; email: string; role: string; avatarUrl: string | null; }

const navigation = [
  ['الرئيسية', '/'],
  ['فرص العمل', '/opportunities'],
  ['للمحامين', '/for-lawyers'],
  ['للمكاتب', '/for-offices'],
  ['الأسئلة الشائعة', '/faq'],
  ['عن زميل', '/about'],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [opportunityCount, setOpportunityCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    void fetch('/api/auth', { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => response.ok ? response.json() : null)
      .then((payload) => { if (active) setUser(payload?.data?.user ?? null); })
      .catch(() => undefined);
    void fetch('/api/platform/public', { cache: 'no-store' })
      .then(async (response) => response.ok ? response.json() : null)
      .then((payload) => { if (active && typeof payload?.data?.opportunities === 'number') setOpportunityCount(payload.data.opportunities); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function logout() {
    await fetch('/api/auth', { method: 'DELETE', credentials: 'same-origin' }).catch(() => undefined);
    window.location.href = '/';
  }

  const nav = (
    <nav className="flex flex-col gap-1 lg:flex-row lg:items-center">
      {navigation.map(([name, href]) => (
        <Link key={href} href={href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-foreground/80 transition hover:bg-muted hover:text-zameel-teal">
          {name}{href === '/opportunities' && opportunityCount !== null ? <span className="mr-1 rounded-full bg-zameel-teal/10 px-2 py-0.5 text-[10px] text-zameel-teal">{opportunityCount}</span> : null}
        </Link>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-xl">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-zameel-teal to-zameel-navy shadow-md"><Scale className="h-6 w-6 text-white" /></span>
          <span><span className="block text-xl font-black leading-5 text-zameel-navy dark:text-zameel-sand">زميل</span><span className="text-[10px] font-semibold text-zameel-teal">Zameel</span></span>
        </Link>
        <div className="hidden lg:block">{nav}</div>
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          {user ? (
            <>
              <Link href={dashboardPathForRole(user.role)}><Button variant="outline" className="gap-2"><User className="h-4 w-4" />{user.name.split(' ')[0]}</Button></Link>
              <Button type="button" variant="ghost" size="icon" onClick={logout} title="تسجيل الخروج"><LogOut className="h-4 w-4" /></Button>
            </>
          ) : (
            <><Link href="/auth/login"><Button variant="ghost">تسجيل الدخول</Button></Link><Link href="/auth/register"><Button className="bg-zameel-teal text-white hover:bg-zameel-teal/90">ابدأ مجاناً</Button></Link></>
          )}
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild className="lg:hidden"><Button variant="ghost" size="icon"><Menu className="h-6 w-6" /></Button></SheetTrigger>
          <SheetContent side="left" className="w-[310px]">
            <SheetTitle className="sr-only">القائمة الرئيسية</SheetTitle>
            <div className="flex h-full flex-col gap-6 pt-6">
              {nav}
              <div className="mt-auto space-y-3 border-t pt-5">
                {user ? (
                  <><Link href={dashboardPathForRole(user.role)} onClick={() => setOpen(false)}><Button className="w-full gap-2 bg-zameel-teal text-white"><User className="h-4 w-4" />لوحة التحكم</Button></Link><Button variant="outline" className="w-full gap-2" onClick={logout}><LogOut className="h-4 w-4" />تسجيل الخروج</Button></>
                ) : (
                  <><Link href="/auth/login" onClick={() => setOpen(false)}><Button variant="outline" className="w-full">تسجيل الدخول</Button></Link><Link href="/auth/register" onClick={() => setOpen(false)}><Button className="w-full bg-zameel-teal text-white">إنشاء حساب</Button></Link></>
                )}
                <div className="flex justify-center"><ThemeToggle /></div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
