"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, Plus, Trash2, Crown, UserCheck, Eye } from "lucide-react";

const teamMembers = [
  { id: "1", name: "محمد عبدالله", email: "mohamed@office.com", role: "OWNER", joinedAt: "2024-01-01", active: true },
  { id: "2", name: "سارة أحمد", email: "sara@office.com", role: "RECRUITER", joinedAt: "2024-03-15", active: true },
  { id: "3", name: "خالد عمر", email: "khaled@office.com", role: "REVIEWER", joinedAt: "2024-06-20", active: true },
];

const roleLabels: Record<string, string> = { OWNER: "مالك المكتب", RECRUITER: "م筛选", REVIEWER: "مراجع" };
const roleIcons: Record<string, typeof Crown> = { OWNER: Crown, RECRUITER: UserCheck, REVIEWER: Eye };
const roleColors: Record<string, string> = { OWNER: "bg-yellow-100 text-yellow-700", RECRUITER: "bg-blue-100 text-blue-700", REVIEWER: "bg-green-100 text-green-700" };

export default function TeamPage() {
  const [showInvite, setShowInvite] = useState(false);

  return (
    <div className="min-h-screen bg-muted/30">
      <DashboardSidebar type="office" />
      <main className="lg:mr-64 p-4 md:p-6 pb-20 lg:pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zameel-navy">فريق العمل</h1>
            <p className="text-muted-foreground">إدارة أعضاء فريقك وصلاحياتهم</p>
          </div>
          <Button className="bg-zameel-teal hover:bg-zameel-teal/90" onClick={() => setShowInvite(!showInvite)}>
            <Plus className="w-4 h-4 ml-1" />
            دعوة عضو
          </Button>
        </div>

        {showInvite && (
          <Card className="mb-6">
            <CardHeader><CardTitle className="text-base">دعوة عضو جديد</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Input placeholder="البريد الإلكتروني" className="flex-1" dir="ltr" />
                <Button className="bg-zameel-teal">إرسال الدعوة</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="text-base">أعضاء الفريق ({teamMembers.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamMembers.map((member) => {
                const RoleIcon = roleIcons[member.role] || Users;
                return (
                  <div key={member.id} className="flex items-center gap-4 p-4 rounded-lg border">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="bg-zameel-teal/10 text-zameel-teal font-bold">{member.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm">{member.name}</p>
                      <p className="text-xs text-muted-foreground" dir="ltr">{member.email}</p>
                    </div>
                    <Badge className={roleColors[member.role]}>
                      <RoleIcon className="w-3 h-3 ml-1" />
                      {roleLabels[member.role]}
                    </Badge>
                    {member.role !== "OWNER" && (
                      <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
