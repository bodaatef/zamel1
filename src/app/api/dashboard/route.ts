import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';
import { db } from '@/lib/db';
import { getRequestContext, verifyOfficeMembership } from '@/lib/auth/context';
import { apiErr, apiOk } from '@/lib/api-helpers';
import { Permission, hasPermission, isAdminRole, isLawyerRole, isOfficeRole } from '@/lib/auth/security';
import { getPlatformMode } from '@/lib/platform-mode';

export const dynamic = 'force-dynamic';

async function lawyerDashboard(userId: string) {
  const profile = await db.lawyerProfile.findUnique({
    where: { userId },
    include: {
      user: { select: { id: true, name: true, email: true, role: true, avatarUrl: true, emailVerified: true } },
      barRecords: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });
  if (!profile) return null;

  const [applicationCount, activeApplicationCount, savedCount, recentApplications, notifications, contactRequests] = await Promise.all([
    db.application.count({ where: { lawyerProfileId: profile.id } }),
    db.application.count({
      where: {
        lawyerProfileId: profile.id,
        status: { notIn: ['HIRED', 'NOT_SELECTED', 'WITHDRAWN', 'CLOSED'] },
      },
    }),
    db.savedOpportunity.count({ where: { lawyerProfileId: profile.id } }),
    db.application.findMany({
      where: { lawyerProfileId: profile.id },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        opportunity: {
          select: {
            id: true,
            title: true,
            type: true,
            office: { select: { name: true, logoUrl: true } },
          },
        },
      },
    }),
    db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: { id: true, type: true, title: true, body: true, link: true, isRead: true, createdAt: true },
    }),
    db.contactRequest.findMany({
      where: { targetUserId: userId },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        status: true,
        message: true,
        createdAt: true,
        office: { select: { name: true, logoUrl: true } },
        application: { select: { opportunity: { select: { id: true, title: true } } } },
      },
    }),
  ]);

  return {
    kind: 'lawyer' as const,
    user: profile.user,
    profile: {
      id: profile.id,
      firstName: profile.firstName,
      lastName: profile.lastName,
      profileCompletion: profile.profileCompletion,
      yearsOfExperience: profile.yearsOfExperience,
      isAvailable: profile.isAvailable,
      verificationStatus: profile.barRecords[0]?.verificationStatus ?? 'NOT_SUBMITTED',
    },
    stats: { applicationCount, activeApplicationCount, savedCount },
    recentApplications,
    notifications,
    contactRequests,
  };
}

async function officeDashboard(userId: string, officeId: string) {
  const membership = await verifyOfficeMembership(userId, officeId);
  if (!membership) return null;
  const office = await db.office.findFirst({
    where: { id: officeId, deletedAt: null },
    select: {
      id: true,
      name: true,
      nameEn: true,
      logoUrl: true,
      verificationStatus: true,
      isActive: true,
      subscription: {
        select: {
          status: true,
          endDate: true,
          trialEndsAt: true,
          plan: {
            select: {
              name: true,
              nameEn: true,
              entitlements: { select: { key: true, value: true } },
            },
          },
        },
      },
    },
  });
  if (!office) return null;

  const [activeCount, draftCount, aggregate, recentOpportunities, recentApplicants] = await Promise.all([
    db.opportunity.count({ where: { officeId, status: 'PUBLISHED', deletedAt: null } }),
    db.opportunity.count({ where: { officeId, status: { in: ['DRAFT', 'PENDING_REVIEW'] }, deletedAt: null } }),
    db.opportunity.aggregate({
      where: { officeId, deletedAt: null },
      _sum: { applicationCount: true, viewsCount: true },
    }),
    db.opportunity.findMany({
      where: { officeId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        title: true,
        type: true,
        status: true,
        applicationCount: true,
        viewsCount: true,
        createdAt: true,
      },
    }),
    db.application.findMany({
      where: { opportunity: { officeId } },
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: {
        id: true,
        status: true,
        createdAt: true,
        opportunity: { select: { id: true, title: true } },
        lawyerProfile: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            yearsOfExperience: true,
            user: { select: { id: true } },
          },
        },
      },
    }),
  ]);

  return {
    kind: 'office' as const,
    office,
    membershipRole: membership.role,
    stats: {
      activeCount,
      draftCount,
      applicationCount: aggregate._sum.applicationCount ?? 0,
      viewsCount: aggregate._sum.viewsCount ?? 0,
    },
    recentOpportunities,
    recentApplicants,
  };
}

async function adminDashboard(role: UserRole) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const lawyerRoles = [
    UserRole.LAW_STUDENT,
    UserRole.LAW_GRADUATE,
    UserRole.TRAINEE_LAWYER,
    UserRole.REGISTERED_LAWYER,
  ];

  const [
    totalUsers,
    totalLawyers,
    totalOffices,
    activeOpportunities,
    newUsersToday,
    applicationsToday,
    pendingLawyerVerifications,
    pendingOfficeVerifications,
    recentReports,
    recentOpportunities,
    platformMode,
  ] = await Promise.all([
    db.user.count({ where: { deletedAt: null } }),
    db.user.count({ where: { role: { in: lawyerRoles }, deletedAt: null } }),
    db.office.count({ where: { deletedAt: null } }),
    db.opportunity.count({ where: { status: 'PUBLISHED', deletedAt: null } }),
    db.user.count({ where: { createdAt: { gte: startOfDay }, deletedAt: null } }),
    db.application.count({ where: { createdAt: { gte: startOfDay } } }),
    db.lawyerBarRecord.count({ where: { verificationStatus: 'PENDING' } }),
    db.officeVerification.count({ where: { status: 'PENDING' } }),
    db.report.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        type: true,
        status: true,
        subject: true,
        createdAt: true,
        reporterUser: { select: { name: true } },
        reportedUser: { select: { name: true } },
      },
    }),
    db.opportunity.findMany({
      where: { status: { in: ['PENDING_REVIEW', 'DRAFT'] }, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        office: { select: { id: true, name: true, verificationStatus: true } },
      },
    }),
    getPlatformMode(),
  ]);

  return {
    kind: 'admin' as const,
    platformMode,
    stats: hasPermission(role, Permission.PLATFORM_ANALYTICS) ? {
      totalUsers,
      totalLawyers,
      totalOffices,
      activeOpportunities,
      newUsersToday,
      applicationsToday,
      pendingVerifications: pendingLawyerVerifications + pendingOfficeVerifications,
    } : null,
    recentReports: hasPermission(role, Permission.REPORT_READ) ? recentReports : [],
    recentOpportunities: hasPermission(role, Permission.PLATFORM_MODERATE) ? recentOpportunities : [],
    capabilities: {
      analytics: hasPermission(role, Permission.PLATFORM_ANALYTICS),
      manageUsers: hasPermission(role, Permission.USER_MANAGE),
      moderateOpportunities: hasPermission(role, Permission.PLATFORM_MODERATE),
      readReports: hasPermission(role, Permission.REPORT_READ),
      resolveReports: hasPermission(role, Permission.REPORT_RESOLVE),
      manageSettings: hasPermission(role, Permission.PLATFORM_SETTINGS),
      readAuditLog: role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN,
    },
  };
}

export async function GET(request: NextRequest) {
  try {
    const ctx = await getRequestContext(request);
    if (!ctx) return apiErr('غير مصدق', 401);

    if (isLawyerRole(ctx.role)) {
      const data = await lawyerDashboard(ctx.userId);
      return data ? apiOk({ data }) : apiErr('الملف المهني غير موجود', 409);
    }
    if (isOfficeRole(ctx.role)) {
      if (!ctx.officeId) return apiErr('حساب المكتب غير مرتبط بمكتب نشط', 409);
      const data = await officeDashboard(ctx.userId, ctx.officeId);
      return data ? apiOk({ data }) : apiErr('المكتب غير موجود أو غير نشط', 404);
    }
    if (isAdminRole(ctx.role) || ctx.role === 'SUPPORT_AGENT') return apiOk({ data: await adminDashboard(ctx.role) });
    return apiErr('لا توجد لوحة تحكم متاحة لهذا الدور', 403);
  } catch (error) {
    console.error('[DASHBOARD] GET error:', error);
    return apiErr('تعذر تحميل لوحة التحكم', 500);
  }
}
