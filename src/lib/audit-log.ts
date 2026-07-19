/**
 * Audit Log System
 * نظام تسجيل الأنشطة والأحداث
 */

import { NextRequest } from 'next/server';

// ==================== TYPES ====================

export interface AuditLogEntry {
  id: string;
  userId?: string;
  userRole?: string;
  action: string;
  entityType: string;
  entityId?: string;
  
  // Old and new values for tracking changes
  oldValue?: any;
  newValue?: any;
  
  // Request metadata
  ipAddress?: string;
  userAgent?: string;
  method?: string; // HTTP method
  endpoint?: string;
  
  // Additional metadata
  metadata?: Record<string, any>;
  
  // Timestamps
  createdAt: Date;
}

export type LogCategory = 
  | 'auth'           // Authentication events
  | 'user'           // User management
  | 'opportunity'    // Opportunities CRUD
  | 'application'    // Applications
  | 'consultation'   // Consultations
  | 'payment'        // Payments & transactions
  | 'admin'          // Admin actions
  | 'security'       // Security events
  | 'system';        // System events

export type LogLevel = 'info' | 'warning' | 'error' | 'critical';

export interface AuditLogFilter {
  userId?: string;
  action?: string;
  entityType?: string;
  category?: LogCategory;
  level?: LogLevel;
  startDate?: Date;
  endDate?: Date;
  ipAddress?: string;
  limit?: number;
  offset?: number;
}

// ==================== ACTION DEFINITIONS ====================

export const AUDIT_ACTIONS = {
  // Authentication
  AUTH_LOGIN: 'auth.login',
  AUTH_LOGOUT: 'auth.logout',
  AUTH_LOGIN_FAILED: 'auth.login_failed',
  AUTH_PASSWORD_RESET: 'auth.password_reset',
  AUTH_PASSWORD_CHANGED: 'auth.password_changed',
  AUTH_SESSION_EXPIRED: 'auth.session_expired',
  AUTH_TOKEN_REFRESHED: 'auth.token_refreshed',
  
  // User Management
  USER_CREATED: 'user.created',
  USER_UPDATED: 'user.updated',
  USER_DELETED: 'user.deleted',
  USER_PROFILE_UPDATED: 'user.profile_updated',
  USER_ROLE_CHANGED: 'user.role_changed',
  USER_STATUS_CHANGED: 'user.status_changed',
  USER_VERIFICATION_SUBMITTED: 'user.verification_submitted',
  USER_VERIFICATION_APPROVED: 'user.verification_approved',
  USER_VERIFICATION_REJECTED: 'user.verification_rejected',
  
  // Opportunities
  OPPORTUNITY_CREATED: 'opportunity.created',
  OPPORTUNITY_UPDATED: 'opportunity.updated',
  OPPORTUNITY_DELETED: 'opportunity.deleted',
  OPPORTUNITY_APPROVED: 'opportunity.approved',
  OPPORTUNITY_REJECTED: 'opportunity.rejected',
  OPPORTUNITY_FEATURED: 'opportunity.featured',
  OPPORTUNITY_VIEWED: 'opportunity.viewed',
  
  // Applications
  APPLICATION_SUBMITTED: 'application.submitted',
  APPLICATION_WITHDRAWN: 'application.withdrawn',
  APPLICATION_VIEWED: 'application.viewed',
  APPLICATION_SHORTLISTED: 'application.shortlisted',
  APPLICATION_HIRED: 'application.hired',
  APPLICATION_REJECTED: 'application.rejected',
  
  // Consultations
  CONSULTATION_CREATED: 'consultation.created',
  CONSULTATION_ACCEPTED: 'consultation.accepted',
  CONSULTATION_STARTED: 'consultation.started',
  CONSULTATION_COMPLETED: 'consultation.completed',
  CONSULTATION_CANCELLED: 'consultation.cancelled',
  CONSULTATION_REFUNDED: 'consultation.refunded',
  CONSULTATION_MESSAGE_SENT: 'consultation.message_sent',
  
  // Payments
  PAYMENT_INITIATED: 'payment.initiated',
  PAYMENT_COMPLETED: 'payment.completed',
  PAYMENT_FAILED: 'payment.failed',
  PAYMENT_REFUNDED: 'payment.refunded',
  PAYOUT_REQUESTED: 'payout.requested',
  PAYOUT_PROCESSED: 'payout.processed',
  
  // Admin Actions
  ADMIN_USER_BANNED: 'admin.user_banned',
  ADMIN_USER_UNSUSPENDED: 'admin.user_unsuspended',
  ADMIN_SETTINGS_CHANGED: 'admin.settings_changed',
  ADMIN_CONTENT_MODERATED: 'admin.content_moderated',
  
  // Security Events
  SECURITY_SUSPICIOUS_LOGIN: 'security.suspicious_login',
  SECURITY_RATE_LIMIT_EXCEEDED: 'security.rate_limit_exceeded',
  SECURITY_BLOCKED_REQUEST: 'security.blocked_request',
  SECURITY_PERMISSION_DENIED: 'security.permission_denied',
  SECURITY_CSRF_FAILURE: 'security.csrf_failure',
  
  // System Events
  SYSTEM_ERROR: 'system.error',
  SYSTEM_CRON_JOB_RUN: 'system.cron_job_run',
  SYSTEM_BACKUP_COMPLETED: 'system.backup_completed',
} as const;

export type AuditAction = typeof AUDIT_ACTIONS[keyof typeof AUDIT_ACTIONS];

// ==================== CATEGORY MAPPING ====================

const ACTION_CATEGORIES: Record<string, LogCategory> = {
  // Auth
  [AUDIT_ACTIONS.AUTH_LOGIN]: 'auth',
  [AUDIT_ACTIONS.AUTH_LOGOUT]: 'auth',
  [AUDIT_ACTIONS.AUTH_LOGIN_FAILED]: 'auth',
  [AUDIT_ACTIONS.AUTH_PASSWORD_RESET]: 'auth',
  [AUDIT_ACTIONS.AUTH_PASSWORD_CHANGED]: 'auth',
  [AUDIT_ACTIONS.AUTH_SESSION_EXPIRED]: 'auth',
  [AUDIT_ACTIONS.AUTH_TOKEN_REFRESHED]: 'auth',
  
  // User
  [AUDIT_ACTIONS.USER_CREATED]: 'user',
  [AUDIT_ACTIONS.USER_UPDATED]: 'user',
  [AUDIT_ACTIONS.USER_DELETED]: 'user',
  [AUDIT_ACTIONS.USER_PROFILE_UPDATED]: 'user',
  [AUDIT_ACTIONS.USER_ROLE_CHANGED]: 'user',
  [AUDIT_ACTIONS.USER_STATUS_CHANGED]: 'user',
  [AUDIT_ACTIONS.USER_VERIFICATION_SUBMITTED]: 'user',
  [AUDIT_ACTIONS.USER_VERIFICATION_APPROVED]: 'user',
  [AUDIT_ACTIONS.USER_VERIFICATION_REJECTED]: 'user',
  
  // Opportunity
  [AUDIT_ACTIONS.OPPORTUNITY_CREATED]: 'opportunity',
  [AUDIT_ACTIONS.OPPORTUNITY_UPDATED]: 'opportunity',
  [AUDIT_ACTIONS.OPPORTUNITY_DELETED]: 'opportunity',
  [AUDIT_ACTIONS.OPPORTUNITY_APPROVED]: 'opportunity',
  [AUDIT_ACTIONS.OPPORTUNITY_REJECTED]: 'opportunity',
  [AUDIT_ACTIONS.OPPORTUNITY_FEATURED]: 'opportunity',
  [AUDIT_ACTIONS.OPPORTUNITY_VIEWED]: 'opportunity',
  
  // Application
  [AUDIT_ACTIONS.APPLICATION_SUBMITTED]: 'application',
  [AUDIT_ACTIONS.APPLICATION_WITHDRAWN]: 'application',
  [AUDIT_ACTIONS.APPLICATION_VIEWED]: 'application',
  [AUDIT_ACTIONS.APPLICATION_SHORTLISTED]: 'application',
  [AUDIT_ACTIONS.APPLICATION_HIRED]: 'application',
  [AUDIT_ACTIONS.APPLICATION_REJECTED]: 'application',
  
  // Consultation
  [AUDIT_ACTIONS.CONSULTATION_CREATED]: 'consultation',
  [AUDIT_ACTIONS.CONSULTATION_ACCEPTED]: 'consultation',
  [AUDIT_ACTIONS.CONSULTATION_STARTED]: 'consultation',
  [AUDIT_ACTIONS.CONSULTATION_COMPLETED]: 'consultation',
  [AUDIT_ACTIONS.CONSULTATION_CANCELLED]: 'consultation',
  [AUDIT_ACTIONS.CONSULTATION_REFUNDED]: 'consultation',
  [AUDIT_ACTIONS.CONSULTATION_MESSAGE_SENT]: 'consultation',
  
  // Payment
  [AUDIT_ACTIONS.PAYMENT_INITIATED]: 'payment',
  [AUDIT_ACTIONS.PAYMENT_COMPLETED]: 'payment',
  [AUDIT_ACTIONS.PAYMENT_FAILED]: 'payment',
  [AUDIT_ACTIONS.PAYMENT_REFUNDED]: 'payment',
  [AUDIT_ACTIONS.PAYOUT_REQUESTED]: 'payment',
  [AUDIT_ACTIONS.PAYOUT_PROCESSED]: 'payment',
  
  // Admin
  [AUDIT_ACTIONS.ADMIN_USER_BANNED]: 'admin',
  [AUDIT_ACTIONS.ADMIN_USER_UNSUSPENDED]: 'admin',
  [AUDIT_ACTIONS.ADMIN_SETTINGS_CHANGED]: 'admin',
  [AUDIT_ACTIONS.ADMIN_CONTENT_MODERATED]: 'admin',
  
  // Security
  [AUDIT_ACTIONS.SECURITY_SUSPICIOUS_LOGIN]: 'security',
  [AUDIT_ACTIONS.SECURITY_RATE_LIMIT_EXCEEDED]: 'security',
  [AUDIT_ACTIONS.SECURITY_BLOCKED_REQUEST]: 'security',
  [AUDIT_ACTIONS.SECURITY_PERMISSION_DENIED]: 'security',
  [AUDIT_ACTIONS.SECURITY_CSRF_FAILURE]: 'security',
  
  // System
  [AUDIT_ACTIONS.SYSTEM_ERROR]: 'system',
  [AUDIT_ACTIONS.SYSTEM_CRON_JOB_RUN]: 'system',
  [AUDIT_ACTIONS.SYSTEM_BACKUP_COMPLETED]: 'system',
};

// ==================== LOG LEVEL MAPPING ====================

const ACTION_LEVELS: Record<string, LogLevel> = {
  // Info level (normal operations)
  [AUDIT_ACTIONS.AUTH_LOGIN]: 'info',
  [AUDIT_ACTIONS.AUTH_LOGOUT]: 'info',
  [AUDIT_ACTIONS.AUTH_PASSWORD_RESET]: 'info',
  [AUDIT_ACTIONS.AUTH_PASSWORD_CHANGED]: 'info',
  [AUDIT_ACTIONS.AUTH_TOKEN_REFRESHED]: 'info',
  [AUDIT_ACTIONS.USER_CREATED]: 'info',
  [AUDIT_ACTIONS.USER_UPDATED]: 'info',
  [AUDIT_ACTIONS.USER_PROFILE_UPDATED]: 'info',
  [AUDIT_ACTIONS.OPPORTUNITY_CREATED]: 'info',
  [AUDIT_ACTIONS.OPPORTUNITY_UPDATED]: 'info',
  [AUDIT_ACTIONS.OPPORTUNITY_VIEWED]: 'info',
  [AUDIT_ACTIONS.APPLICATION_SUBMITTED]: 'info',
  [AUDIT_ACTIONS.APPLICATION_WITHDRAWN]: 'info',
  [AUDIT_ACTIONS.APPLICATION_VIEWED]: 'info',
  [AUDIT_ACTIONS.APPLICATION_SHORTLISTED]: 'info',
  [AUDIT_ACTIONS.APPLICATION_HIRED]: 'info',
  [AUDIT_ACTIONS.CONSULTATION_CREATED]: 'info',
  [AUDIT_ACTIONS.CONSULTATION_ACCEPTED]: 'info',
  [AUDIT_ACTIONS.CONSULTATION_STARTED]: 'info',
  [AUDIT_ACTIONS.CONSULTATION_COMPLETED]: 'info',
  [AUDIT_ACTIONS.CONSULTATION_MESSAGE_SENT]: 'info',
  [AUDIT_ACTIONS.PAYMENT_INITIATED]: 'info',
  [AUDIT_ACTIONS.PAYMENT_COMPLETED]: 'info',
  [AUDIT_ACTIONS.PAYOUT_REQUESTED]: 'info',
  [AUDIT_ACTIONS.PAYOUT_PROCESSED]: 'info',
  [AUDIT_ACTIONS.ADMIN_SETTINGS_CHANGED]: 'info',
  [AUDIT_ACTIONS.ADMIN_CONTENT_MODERATED]: 'info',
  [AUDIT_ACTIONS.SYSTEM_CRON_JOB_RUN]: 'info',
  [AUDIT_ACTIONS.SYSTEM_BACKUP_COMPLETED]: 'info',
  
  // Warning level (attention needed)
  [AUDIT_ACTIONS.AUTH_LOGIN_FAILED]: 'warning',
  [AUDIT_ACTIONS.AUTH_SESSION_EXPIRED]: 'warning',
  [AUDIT_ACTIONS.USER_ROLE_CHANGED]: 'warning',
  [AUDIT_ACTIONS.USER_STATUS_CHANGED]: 'warning',
  [AUDIT_ACTIONS.USER_DELETED]: 'warning',
  [AUDIT_ACTIONS.OPPORTUNITY_DELETED]: 'warning',
  [AUDIT_ACTIONS.APPLICATION_REJECTED]: 'warning',
  [AUDIT_ACTIONS.CONSULTATION_CANCELLED]: 'warning',
  [AUDIT_ACTIONS.CONSULTATION_REFUNDED]: 'warning',
  [AUDIT_ACTIONS.PAYMENT_FAILED]: 'warning',
  [AUDIT_ACTIONS.PAYMENT_REFUNDED]: 'warning',
  [AUDIT_ACTIONS.ADMIN_USER_BANNED]: 'warning',
  [AUDIT_ACTIONS.ADMIN_USER_UNSUSPENDED]: 'warning',
  
  // Error level (problems)
  [AUDIT_ACTIONS.USER_VERIFICATION_REJECTED]: 'error',
  [AUDIT_ACTIONS.OPPORTUNITY_REJECTED]: 'error',
  [AUDIT_ACTIONS.SECURITY_RATE_LIMIT_EXCEEDED]: 'error',
  [AUDIT_ACTIONS.SECURITY_PERMISSION_DENIED]: 'error',
  [AUDIT_ACTIONS.SECURITY_CSRF_FAILURE]: 'error',
  [AUDIT_ACTIONS.SYSTEM_ERROR]: 'error',
  
  // Critical level (serious issues)
  [AUDIT_ACTIONS.SECURITY_SUSPICIOUS_LOGIN]: 'critical',
  [AUDIT_ACTIONS.SECURITY_BLOCKED_REQUEST]: 'critical',
};

// ==================== AUDIT LOGGER CLASS ====================

class AuditLogger {
  private logs: AuditLogEntry[] = [];
  private static instance: AuditLogger;

  private constructor() {}

  static getInstance(): AuditLogger {
    if (!AuditLogger.instance) {
      AuditLogger.instance = new AuditLogger();
    }
    return AuditLogger.instance;
  }

  /**
   * Create a new audit log entry
   */
  async log(entry: Omit<AuditLogEntry, 'id' | 'createdAt'>): Promise<AuditLogEntry> {
    const fullEntry: AuditLogEntry = {
      ...entry,
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
    };

    // Store in memory (in production, save to database)
    this.logs.push(fullEntry);

    // Log to console based on level
    const level = ACTION_LEVELS[entry.action] || 'info';
    this.consoleLog(level, fullEntry);

    // In production, you would also:
    // - Save to database via Prisma
    // - Send to external logging service (e.g., Datadog, Sentry)
    // - Trigger alerts for critical events
    
    return fullEntry;
  }

  /**
   * Quick log helper for common operations
   */
  async logAction(
    action: keyof typeof AUDIT_ACTIONS,
    options: {
      userId?: string;
      userRole?: string;
      entityType: string;
      entityId?: string;
      oldValue?: any;
      newValue?: any;
      request?: NextRequest;
      metadata?: Record<string, any>;
    }
  ): Promise<AuditLogEntry> {
    return this.log({
      action: AUDIT_ACTIONS[action],
      userId: options.userId,
      userRole: options.userRole,
      entityType: options.entityType,
      entityId: options.entityId,
      oldValue: options.oldValue,
      newValue: options.newValue,
      ipAddress: options.request?.headers.get('x-forwarded-for')?.split(',')[0],
      userAgent: options.request?.headers.get('user-agent'),
      method: options.request?.method,
      endpoint: options.request?.nextUrl?.pathname,
      metadata: options.metadata,
    });
  }

  /**
   * Get logs with optional filtering
   */
  getLogs(filter?: AuditLogFilter): {
    entries: AuditLogEntry[];
    total: number;
    filtered: number;
  } {
    let filteredLogs = [...this.logs];

    // Apply filters
    if (filter) {
      if (filter.userId) {
        filteredLogs = filteredLogs.filter(l => l.userId === filter.userId);
      }
      if (filter.action) {
        filteredLogs = filteredLogs.filter(l => l.action === filter.action);
      }
      if (filter.entityType) {
        filteredLogs = filteredLogs.filter(l => l.entityType === filter.entityType);
      }
      if (filter.category) {
        filteredLogs = filteredLogs.filter(l => 
          ACTION_CATEGORIES[l.action] === filter.category
        );
      }
      if (filter.level) {
        filteredLogs = filteredLogs.filter(l => 
          (ACTION_LEVELS[l.action] || 'info') === filter.level
        );
      }
      if (filter.startDate) {
        filteredLogs = filteredLogs.filter(l => 
          new Date(l.createdAt) >= filter.startDate
        );
      }
      if (filter.endDate) {
        filteredLogs = filteredLogs.filter(l => 
          new Date(l.createdAt) <= filter.endDate
        );
      }
      if (filter.ipAddress) {
        filteredLogs = filteredLogs.filter(l => l.ipAddress === filter.ipAddress);
      }
    }

    // Sort by date (newest first)
    filteredLogs.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // Apply pagination
    const offset = filter?.offset || 0;
    const limit = filter?.limit || 50;
    const paginatedLogs = filteredLogs.slice(offset, offset + limit);

    return {
      entries: paginatedLogs,
      total: this.logs.length,
      filtered: filteredLogs.length,
    };
  }

  /**
   * Get logs for a specific entity
   */
  getEntityLogs(entityType: string, entityId: string): AuditLogEntry[] {
    return this.logs.filter(
      l => l.entityType === entityType && l.entityId === entityId
    );
  }

  /**
   * Get logs for a specific user
   */
  getUserLogs(userId: string): AuditLogEntry[] {
    return this.logs.filter(l => l.userId === userId);
  }

  /**
   * Clear old logs (for maintenance)
   */
  clearOldLogs(olderThanDays: number = 90): number {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);
    
    const beforeCount = this.logs.length;
    this.logs = this.logs.filter(l => new Date(l.createdAt) > cutoffDate);
    
    return beforeCount - this.logs.length;
  }

  /**
   * Export logs to JSON
   */
  exportLogs(filter?: AuditLogFilter): string {
    const { entries } = this.getLogs(filter);
    return JSON.stringify(entries, null, 2);
  }

  /**
   * Console logging with formatting
   */
  private consoleLog(level: LogLevel, entry: AuditLogEntry): void {
    const timestamp = entry.createdAt.toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
    
    switch (level) {
      case 'critical':
        console.error(`\x1b[41m${prefix}\x1b[0m`, entry); // Red background
        break;
      case 'error':
        console.error(`${prefix}`, entry);
        break;
      case 'warning':
        console.warn(`\x1b[33m${prefix}\x1b[0m`, entry); // Yellow
        break;
      default:
        console.log(`${prefix}`, entry);
    }
  }
}

// ==================== EXPORT SINGLETON ====================

export const auditLogger = AuditLogger.getInstance();

// ==================== HELPER FUNCTIONS ====================

/**
 * Create audit middleware for API routes
 */
export function createAuditMiddleware(action: keyof typeof AUDIT_ACTIONS) {
  return async (
    request: NextRequest,
    options: {
      userId?: string;
      userRole?: string;
      entityType: string;
      entityId?: string;
      oldValue?: any;
      newValue?: any;
      metadata?: Record<string, any>;
    }
  ) => {
    await auditLogger.logAction(action, {
      ...options,
      request,
    });
  };
}

/**
 * Get human-readable action name in Arabic
 */
export function getActionName(action: string): string {
  const names: Record<string, string> = {
    // Auth
    'auth.login': 'تسجيل دخول',
    'auth.logout': 'تسجيل خروج',
    'auth.login_failed': 'فشل تسجيل الدخول',
    'auth.password_reset': 'إعادة تعيين كلمة المرور',
    'auth.password_changed': 'تغيير كلمة المرور',
    
    // User
    'user.created': 'إنشاء مستخدم',
    'user.updated': 'تحديث مستخدم',
    'user.deleted': 'حذف مستخدم',
    'user.profile_updated': 'تحديث الملف الشخصي',
    'user.role_changed': 'تغيير دور المستخدم',
    'user.status_changed': 'تغيير حالة المستخدم',
    
    // Opportunity
    'opportunity.created': 'إنشاء فرصة',
    'opportunity.updated': 'تحديث فرصة',
    'opportunity.deleted': 'حذف فرصة',
    
    // Application
    'application.submitted': 'تقديم طلب',
    'application.withdrawn': 'سحب طلب',
    'application.hired': 'توظيف مرشح',
    
    // Consultation
    'consultation.created': 'إنشاء استشارة',
    'consultation.accepted': 'قبول استشارة',
    'consultation.completed': 'إكمال استشارة',
    'consultation.cancelled': 'إلغاء استشارة',
    
    // Payment
    'payment.completed': 'اكتمال دفع',
    'payment.failed': 'فشل الدفع',
    
    // Security
    'security.suspicious_login': 'محاولة دخول مشبوهة',
    'security.rate_limit_exceeded': 'تجاوز حد الطلبات',
    'security.blocked_request': 'طلب محظور',
    
    // Admin
    'admin.user_banned': 'حظر مستخدم',
    'admin.settings_changed': 'تغيير إعدادات النظام',
  };
  
  return names[action] || action;
}

/**
 * Get category name in Arabic
 */
export function getCategoryName(category: LogCategory): string {
  const names: Record<LogCategory, string> = {
    auth: 'المصادقة',
    user: 'المستخدمين',
    opportunity: 'فرص العمل',
    application: 'الطلبات',
    consultation: 'الاستشارات',
    payment: 'المدفوعات',
    admin: 'إدارة النظام',
    security: 'الأمان',
    system: 'النظام',
  };
  
  return names[category];
}

/**
 * Get level name in Arabic with color class
 */
export function getLevelInfo(level: LogLevel): { name: string; colorClass: string } {
  const info = {
    info: { name: 'عادي', colorClass: 'text-blue-600 bg-blue-100' },
    warning: { name: 'تحذير', colorClass: 'text-yellow-600 bg-yellow-100' },
    error: { name: 'خطأ', colorClass: 'text-red-600 bg-red-100' },
    critical: { name: 'حرج', colorClass: 'text-red-700 bg-red-200 font-bold' },
  };
  
  return info[level];
}
