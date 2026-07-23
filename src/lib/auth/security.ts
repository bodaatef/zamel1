import { randomBytes } from 'crypto';
import { UserRole } from '@prisma/client';

export { UserRole };
export type UserRoleType = UserRole;

export const LAWYER_ROLES: UserRole[] = [
  UserRole.LAW_STUDENT,
  UserRole.LAW_GRADUATE,
  UserRole.TRAINEE_LAWYER,
  UserRole.REGISTERED_LAWYER,
];

export const OFFICE_ROLES: UserRole[] = [
  UserRole.OFFICE_OWNER,
  UserRole.OFFICE_RECRUITER,
  UserRole.OFFICE_REVIEWER,
];

export const PLATFORM_ADMIN_ROLES: UserRole[] = [
  UserRole.SUPER_ADMIN,
  UserRole.ADMIN,
  UserRole.MODERATOR,
];

export function isLawyerRole(role: string): boolean {
  return LAWYER_ROLES.includes(role as UserRole);
}
export function isOfficeRole(role: string): boolean {
  return OFFICE_ROLES.includes(role as UserRole);
}
export function isAdminRole(role: string): boolean {
  return PLATFORM_ADMIN_ROLES.includes(role as UserRole);
}

export const Permission = {
  OPPORTUNITY_CREATE: 'opportunity:create',
  OPPORTUNITY_READ: 'opportunity:read',
  OPPORTUNITY_UPDATE: 'opportunity:update',
  OPPORTUNITY_DELETE: 'opportunity:delete',
  OPPORTUNITY_FEATURE: 'opportunity:feature',
  APPLICATION_SUBMIT: 'application:submit',
  APPLICATION_READ_OWN: 'application:read_own',
  APPLICATION_READ_OFFICE: 'application:read_office',
  APPLICATION_UPDATE: 'application:update',
  APPLICATION_WITHDRAW: 'application:withdraw',
  CONTACT_REQUEST_CREATE: 'contact_request:create',
  CONTACT_REQUEST_READ: 'contact_request:read',
  CONTACT_REQUEST_RESPOND: 'contact_request:respond',
  USER_READ: 'user:read',
  USER_UPDATE_OWN: 'user:update_own',
  USER_MANAGE: 'user:manage',
  OFFICE_MANAGE: 'office:manage',
  OFFICE_READ: 'office:read',
  PLATFORM_SETTINGS: 'platform:settings',
  PLATFORM_ANALYTICS: 'platform:analytics',
  PLATFORM_MODERATE: 'platform:moderate',
  PLATFORM_BETA_ACCESS: 'platform:beta_access',
  REPORT_CREATE: 'report:create',
  REPORT_READ: 'report:read',
  REPORT_RESOLVE: 'report:resolve',
} as const;

export type PermissionType = (typeof Permission)[keyof typeof Permission];
const ALL_PERMISSIONS = Object.values(Permission);

export const ROLE_PERMISSIONS: Record<UserRole, PermissionType[]> = {
  [UserRole.SUPER_ADMIN]: ALL_PERMISSIONS,
  [UserRole.ADMIN]: [
    Permission.OPPORTUNITY_READ,
    Permission.OPPORTUNITY_UPDATE,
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
  [UserRole.SUPPORT_AGENT]: [
    Permission.OPPORTUNITY_READ,
    Permission.APPLICATION_READ_OFFICE,
    Permission.USER_READ,
    Permission.OFFICE_READ,
    Permission.REPORT_READ,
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
    Permission.OFFICE_READ,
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
};

export function hasPermission(role: string, permission: PermissionType): boolean {
  return ROLE_PERMISSIONS[role as UserRole]?.includes(permission) ?? false;
}
export function hasAnyPermission(role: string, permissions: PermissionType[]): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}
export function getRolePermissions(role: string): PermissionType[] {
  return ROLE_PERMISSIONS[role as UserRole] ?? [];
}

export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong' | 'very_strong';
}

export function validatePassword(password: string): PasswordValidationResult {
  const errors: string[] = [];
  let score = 0;
  if (password.length < 8) errors.push('يجب أن تكون كلمة المرور 8 أحرف على الأقل'); else score += 20;
  if (new TextEncoder().encode(password).length > 72) errors.push('يجب ألا تتجاوز كلمة المرور 72 بايت UTF-8');
  if (/[A-Z]/.test(password)) score += 20; else errors.push('يجب أن تحتوي على حرف كبير');
  if (/[a-z]/.test(password)) score += 20; else errors.push('يجب أن تحتوي على حرف صغير');
  if (/\d/.test(password)) score += 20; else errors.push('يجب أن تحتوي على رقم');
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(password)) score += 20;
  else errors.push('يجب أن تحتوي على رمز خاص');
  if (['password', '123456', 'qwerty', 'admin', 'zameel'].some((value) => password.toLowerCase().includes(value))) {
    errors.push('كلمة المرور تحتوي على نمط شائع');
  }
  const strength = score >= 80 ? 'very_strong' : score >= 60 ? 'strong' : score >= 40 ? 'medium' : 'weak';
  return { isValid: errors.length === 0, errors, strength };
}

export function validateEmail(email: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email) && email.length <= 254;
}
export function validateHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && Boolean(url.hostname);
  } catch {
    return false;
  }
}
export function validateEgyptianPhone(phone: string): boolean {
  return /^(\+20|0)?1[0125][0-9]{8}$/.test(phone.replace(/\s/g, ''));
}
export function sanitizeInput(input: string): string {
  return typeof input === 'string'
    ? input.replace(/\0/g, '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim()
    : '';
}
export function generateSecureToken(length: number = 32): string {
  return randomBytes(Math.ceil(length * 0.75) + 2).toString('base64url').slice(0, length);
}
export function getClientIP(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? request.headers.get('x-real-ip')
    ?? 'unknown';
}
export function anonymizeIP(ip: string): string {
  if (!ip || ip === 'unknown') return ip;
  const parts = ip.split('.');
  return parts.length === 4 ? `${parts[0]}.${parts[1]}.xxx.xxx` : ip;
}
export const CORS_CONFIG = {
  allowedOrigins: [process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'],
  allowedMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
};
