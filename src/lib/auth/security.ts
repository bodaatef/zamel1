/**
 * Zameel Platform Security & Authorization
 * أمان وتفويض منصة زميل
 */

// ==================== ENV HELPERS ====================

function requireEnv(key: string, fallback?: string): string {
  const val = process.env[key] ?? fallback;
  if (!val && process.env.NODE_ENV === 'production') {
    throw new Error(`FATAL: ${key} must be set in production`);
  }
  return val || '';
}

// ==================== ROLES (matches Prisma UserRole enum) ====================

export const UserRole = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  MODERATOR: 'MODERATOR',
  LAW_STUDENT: 'LAW_STUDENT',
  LAW_GRADUATE: 'LAW_GRADUATE',
  TRAINEE_LAWYER: 'TRAINEE_LAWYER',
  REGISTERED_LAWYER: 'REGISTERED_LAWYER',
  OFFICE_OWNER: 'OFFICE_OWNER',
  OFFICE_RECRUITER: 'OFFICE_RECRUITER',
  OFFICE_REVIEWER: 'OFFICE_REVIEWER',
  VIEWER: 'VIEWER',
} as const;

export type UserRoleType = (typeof UserRole)[keyof typeof UserRole];

// ==================== ROLE GROUPS ====================

export const LAWYER_ROLES: UserRoleType[] = [
  UserRole.LAW_STUDENT,
  UserRole.LAW_GRADUATE,
  UserRole.TRAINEE_LAWYER,
  UserRole.REGISTERED_LAWYER,
];

export const OFFICE_ROLES: UserRoleType[] = [
  UserRole.OFFICE_OWNER,
  UserRole.OFFICE_RECRUITER,
  UserRole.OFFICE_REVIEWER,
];

export const PLATFORM_ADMIN_ROLES: UserRoleType[] = [
  UserRole.SUPER_ADMIN,
  UserRole.ADMIN,
  UserRole.MODERATOR,
];

export function isLawyerRole(role: string): boolean {
  return LAWYER_ROLES.includes(role as UserRoleType);
}

export function isOfficeRole(role: string): boolean {
  return OFFICE_ROLES.includes(role as UserRoleType);
}

export function isAdminRole(role: string): boolean {
  return PLATFORM_ADMIN_ROLES.includes(role as UserRoleType);
}

// ==================== PERMISSIONS ====================

export const Permission = {
  // Opportunities
  OPPORTUNITY_CREATE: 'opportunity:create',
  OPPORTUNITY_READ: 'opportunity:read',
  OPPORTUNITY_UPDATE: 'opportunity:update',
  OPPORTUNITY_DELETE: 'opportunity:delete',
  OPPORTUNITY_FEATURE: 'opportunity:feature',

  // Applications
  APPLICATION_SUBMIT: 'application:submit',
  APPLICATION_READ_OWN: 'application:read_own',
  APPLICATION_READ_OFFICE: 'application:read_office',
  APPLICATION_UPDATE: 'application:update',
  APPLICATION_WITHDRAW: 'application:withdraw',

  // Contact Requests
  CONTACT_REQUEST_CREATE: 'contact_request:create',
  CONTACT_REQUEST_READ: 'contact_request:read',
  CONTACT_REQUEST_RESPOND: 'contact_request:respond',

  // Users
  USER_READ: 'user:read',
  USER_UPDATE_OWN: 'user:update_own',
  USER_MANAGE: 'user:manage',

  // Office
  OFFICE_MANAGE: 'office:manage',
  OFFICE_READ: 'office:read',

  // Platform Admin
  PLATFORM_SETTINGS: 'platform:settings',
  PLATFORM_ANALYTICS: 'platform:analytics',
  PLATFORM_MODERATE: 'platform:moderate',
  PLATFORM_BETA_ACCESS: 'platform:beta_access',

  // Reports
  REPORT_CREATE: 'report:create',
  REPORT_READ: 'report:read',
  REPORT_RESOLVE: 'report:resolve',
} as const;

export type PermissionType = (typeof Permission)[keyof typeof Permission];

// ==================== ROLE → PERMISSION MATRIX ====================

const ALL_PERMISSIONS = Object.values(Permission);

export const ROLE_PERMISSIONS: Record<UserRoleType, PermissionType[]> = {
  [UserRole.SUPER_ADMIN]: ALL_PERMISSIONS,

  [UserRole.ADMIN]: [
    Permission.OPPORTUNITY_READ,
    Permission.OPPORTUNITY_FEATURE,
    Permission.APPLICATION_READ_OFFICE,
    Permission.USER_READ,
    Permission.USER_MANAGE,
    Permission.OFFICE_READ,
    Permission.OFFICE_MANAGE,
    Permission.PLATFORM_SETTINGS,
    Permission.PLATFORM_ANALYTICS,
    Permission.PLATFORM_MODERATE,
    Permission.PLATFORM_BETA_ACCESS,
    Permission.REPORT_READ,
    Permission.REPORT_RESOLVE,
  ],

  [UserRole.MODERATOR]: [
    Permission.OPPORTUNITY_READ,
    Permission.OPPORTUNITY_UPDATE,
    Permission.APPLICATION_READ_OFFICE,
    Permission.USER_READ,
    Permission.PLATFORM_MODERATE,
    Permission.REPORT_READ,
    Permission.REPORT_RESOLVE,
  ],

  [UserRole.OFFICE_OWNER]: [
    Permission.OPPORTUNITY_CREATE,
    Permission.OPPORTUNITY_READ,
    Permission.OPPORTUNITY_UPDATE,
    Permission.OPPORTUNITY_DELETE,
    Permission.APPLICATION_READ_OFFICE,
    Permission.APPLICATION_UPDATE,
    Permission.CONTACT_REQUEST_READ,
    Permission.CONTACT_REQUEST_RESPOND,
    Permission.USER_READ,
    Permission.OFFICE_MANAGE,
  ],

  [UserRole.OFFICE_RECRUITER]: [
    Permission.OPPORTUNITY_CREATE,
    Permission.OPPORTUNITY_READ,
    Permission.OPPORTUNITY_UPDATE,
    Permission.APPLICATION_READ_OFFICE,
    Permission.APPLICATION_UPDATE,
    Permission.CONTACT_REQUEST_READ,
    Permission.CONTACT_REQUEST_RESPOND,
    Permission.USER_READ,
  ],

  [UserRole.OFFICE_REVIEWER]: [
    Permission.OPPORTUNITY_READ,
    Permission.APPLICATION_READ_OFFICE,
    Permission.APPLICATION_UPDATE,
    Permission.USER_READ,
  ],

  [UserRole.REGISTERED_LAWYER]: [
    Permission.OPPORTUNITY_READ,
    Permission.APPLICATION_SUBMIT,
    Permission.APPLICATION_READ_OWN,
    Permission.APPLICATION_WITHDRAW,
    Permission.CONTACT_REQUEST_CREATE,
    Permission.USER_READ,
    Permission.USER_UPDATE_OWN,
  ],

  [UserRole.TRAINEE_LAWYER]: [
    Permission.OPPORTUNITY_READ,
    Permission.APPLICATION_SUBMIT,
    Permission.APPLICATION_READ_OWN,
    Permission.APPLICATION_WITHDRAW,
    Permission.USER_READ,
    Permission.USER_UPDATE_OWN,
  ],

  [UserRole.LAW_GRADUATE]: [
    Permission.OPPORTUNITY_READ,
    Permission.APPLICATION_SUBMIT,
    Permission.APPLICATION_READ_OWN,
    Permission.APPLICATION_WITHDRAW,
    Permission.USER_READ,
    Permission.USER_UPDATE_OWN,
  ],

  [UserRole.LAW_STUDENT]: [
    Permission.OPPORTUNITY_READ,
    Permission.APPLICATION_SUBMIT,
    Permission.APPLICATION_READ_OWN,
    Permission.APPLICATION_WITHDRAW,
    Permission.USER_READ,
    Permission.USER_UPDATE_OWN,
  ],

  [UserRole.VIEWER]: [
    Permission.OPPORTUNITY_READ,
    Permission.USER_READ,
  ],
};

// ==================== AUTH HELPERS ====================

export function hasPermission(role: UserRoleType, permission: PermissionType): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function hasAnyPermission(role: UserRoleType, permissions: PermissionType[]): boolean {
  return permissions.some(p => hasPermission(role, p));
}

export function getRolePermissions(role: UserRoleType): PermissionType[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

// ==================== PASSWORD VALIDATION ====================

export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong' | 'very_strong';
}

export function validatePassword(password: string): PasswordValidationResult {
  const errors: string[] = [];
  let score = 0;

  if (password.length < 8) {
    errors.push('يجب أن تكون كلمة المرور 8 أحرف على الأقل');
  } else {
    score += 20;
  }

  if (password.length > 128) {
    errors.push('يجب أن لا تتجاوز كلمة المرور 128 حرف');
  }

  if (/[A-Z]/.test(password)) score += 20;
  else errors.push('يجب أن تحتوي على حرف كبير');

  if (/[a-z]/.test(password)) score += 20;
  else errors.push('يجب أن تحتوي على حرف صغير');

  if (/\d/.test(password)) score += 20;
  else errors.push('يجب أن تحتوي على رقم');

  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 20;
  else errors.push('يجب أن تحتوي على رمز خاص');

  const blocked = ['password', '123456', 'qwerty', 'admin', 'zameel'];
  if (blocked.some(p => password.toLowerCase().includes(p))) {
    errors.push('كلمة المرور تحتوي على نمط شائع');
  }

  let strength: PasswordValidationResult['strength'] = 'weak';
  if (score >= 80) strength = 'very_strong';
  else if (score >= 60) strength = 'strong';
  else if (score >= 40) strength = 'medium';

  return { isValid: errors.length === 0, errors, strength };
}

// ==================== EMAIL / PHONE VALIDATION ====================

export function validateEmail(email: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email) && email.length <= 254;
}

export function validateEgyptianPhone(phone: string): boolean {
  return /^(\+20|0)?1[0-25][0-9]{8}$/.test(phone.replace(/\s/g, ''));
}

// ==================== INPUT SANITIZATION ====================

export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/\0/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
}

// ==================== TOKEN GENERATION ====================

export function generateSecureToken(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => chars[byte % chars.length]).join('');
}

// ==================== IP UTILS ====================

export function getClientIP(request: Request): string {
  const headers = request.headers;
  return headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? headers.get('x-real-ip')
    ?? 'unknown';
}

export function anonymizeIP(ip: string): string {
  if (!ip || ip === 'unknown') return ip;
  const parts = ip.split('.');
  if (parts.length === 4) return `${parts[0]}.${parts[1]}.xxx.xxx`;
  return ip;
}

// ==================== CORS CONFIG ====================

export const CORS_CONFIG = {
  allowedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  ],
  allowedMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
};
