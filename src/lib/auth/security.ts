/**
 * Zameel Platform - Advanced Security & Authentication System
 * نظام الأمان والمصادقة المتقدم لمنصة زميل
 */

// ==================== CONFIGURATION ====================

/**
 * CRITICAL: JWT Secret must be set in environment variables
 * In production, NEVER use fallback secrets
 * Generate with: openssl rand -base64 64
 */
const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('FATAL: JWT_SECRET must be set in production (min 32 characters)')
    }
    console.warn('[SECURITY] WARNING: Using development-only JWT secret. Set JWT_SECRET in production!')
    return 'dev-secret-key-must-be-replaced-in-production-2024'
  }
  return secret
}

export const SECURITY_CONFIG = {
  // JWT Configuration
  jwt: {
    get secret() { return getJwtSecret() },
    expiresIn: '7d', // 7 days for remember me
    sessionExpiry: '24h', // 24 hours for normal session
    refreshExpiry: '30d', // 30 days for refresh token
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100, // Max requests per window
    maxLoginAttempts: 5, // Max login attempts
    lockoutDuration: 15 * 60 * 1000, // 15 minutes lockout
    maxConsultationBookings: 10, // Max bookings per hour
  },
  
  // Password Policy
  password: {
    minLength: 8,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    // Common passwords to block
    blockedPatterns: ['password', '123456', 'qwerty', 'admin', 'zameel'],
  },
  
  // Session Security
  session: {
    maxSessionsPerUser: 3, // Limit concurrent sessions
    cookieName: 'zameel_session',
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
      maxAge: 86400, // 24 hours in seconds
    },
  },
  
  // CORS Configuration
  cors: {
    allowedOrigins: [
      'http://localhost:3000',
      'https://zameel.com',
      'https://www.zameel.com',
    ],
    allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-CSRF-Token'],
    maxAge: 86400, // 24 hours
  },
};

// ==================== USER ROLES & PERMISSIONS ====================
export const ROLES = {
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
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

// Role hierarchy (higher number = more permissions)
export const ROLE_HIERARCHY: Record<Role, number> = {
  [ROLES.SUPER_ADMIN]: 100,
  [ROLES.ADMIN]: 90,
  [ROLES.MODERATOR]: 70,
  [ROLES.OFFICE_OWNER]: 60,
  [ROLES.OFFICE_REVIEWER]: 55,
  [ROLES.OFFICE_RECRUITER]: 50,
  [ROLES.REGISTERED_LAWYER]: 40,
  [ROLES.TRAINEE_LAWYER]: 35,
  [ROLES.LAW_GRADUATE]: 30,
  [ROLES.LAW_STUDENT]: 20,
};

// Permissions matrix
export const PERMISSIONS = {
  // User Management
  USERS_CREATE: 'users:create',
  USERS_READ: 'users:read',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',
  USERS_MANAGE_ROLES: 'users:manage_roles',
  
  // Opportunities
  OPPORTUNITIES_CREATE: 'opportunities:create',
  OPPORTUNITIES_READ: 'opportunities:read',
  OPPORTUNITIES_UPDATE: 'opportunities:update',
  OPPORTUNITIES_DELETE: 'opportunities:delete',
  OPPORTUNITIES_FEATURE: 'opportunities:feature',
  
  // Consultations
  CONSULTATIONS_CREATE: 'consultations:create',
  CONSULTATIONS_READ: 'consultations:read',
  CONSULTATIONS_MANAGE: 'consultations:manage',
  CONSULTATIONS_CANCEL: 'consultations:cancel',
  CONSULTATIONS_REFUND: 'consultations:refund',
  
  // Applications
  APPLICATIONS_SUBMIT: 'applications:submit',
  APPLICATIONS_REVIEW: 'applications:review',
  APPLICATIONS_MANAGE: 'applications:manage',
  
  // Payments
  PAYMENTS_PROCESS: 'payments:process',
  PAYMENTS_REFUND: 'payments:refund',
  PAYOUTS_MANAGE: 'payouts:manage',
  
  // Platform Management
  PLATFORM_SETTINGS: 'platform:settings',
  PLATFORM_ANALYTICS: 'platform:analytics',
  PLATFORM_MODERATE: 'platform:moderate',
  
  // Profile
  PROFILE_EDIT_OWN: 'profile:edit_own',
  PROFILE_VIEW_PUBLIC: 'profile:view_public',
  PROFILE_VERIFY: 'profile:verify',
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Role to permissions mapping
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.ADMIN]: Object.values(PERMISSIONS).filter(p => !p.includes('super')),
  [ROLES.MODERATOR]: [
    PERMISSIONS.OPPORTUNITIES_READ,
    PERMISSIONS.OPPORTUNITIES_UPDATE,
    PERMISSIONS.PLATFORM_MODERATE,
    PERMISSIONS.APPLICATIONS_REVIEW,
    PERMISSIONS.PROFILE_VERIFY,
  ],
  [ROLES.OFFICE_OWNER]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.OPPORTUNITIES_CREATE,
    PERMISSIONS.OPPORTUNITIES_READ,
    PERMISSIONS.OPPORTUNITIES_UPDATE,
    PERMISSIONS.OPPORTUNITIES_DELETE,
    PERMISSIONS.CONSULTATIONS_CREATE,
    PERMISSIONS.CONSULTATIONS_READ,
    PERMISSIONS.CONSULTATIONS_MANAGE,
    PERMISSIONS.APPLICATIONS_SUBMIT,
    PERMISSIONS.APPLICATIONS_REVIEW,
    PERMISSIONS.PAYMENTS_PROCESS,
    PERMISSIONS.PAYMENTs_REFUND,
    PERMISSIONS.PROFILE_EDIT_OWN,
    PERMISSIONS.PROFILE_VIEW_PUBLIC,
  ],
  [ROLES.OFFICE_REVIEWER]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.OPPORTUNITIES_READ,
    PERMISSIONS.APPLICATIONS_REVIEW,
    PERMISSIONS.PROFILE_VIEW_PUBLIC,
  ],
  [ROLES.OFFICE_RECRUITER]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.OPPORTUNITIES_CREATE,
    PERMISSIONS.OPPORTUNITIES_READ,
    PERMISSIONS.OPPORTUNTIES_UPDATE,
    PERMISSIONS.APPLICATIONS_REVIEW,
    PERMISSIONS.PROFILE_VIEW_PUBLIC,
  ],
  [ROLES.REGISTERED_LAWYER]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.OPPORTUNITIES_READ,
    PERMISSIONS.CONSULTATIONS_CREATE,
    PERMISSIONS.CONSULTATIONS_READ,
    PERMISSIONS.CONSULTATIONS_MANAGE,
    PERMISSIONS.APPLICATIONS_SUBMIT,
    PERMISSIONS.PAYMENTS_PROCESS,
    PERMISSIONS.PAYOUTS_MANAGE,
    PERMISSIONS.PROFILE_EDIT_OWN,
    PERMISSIONS.PROFILE_VIEW_PUBLIC,
  ],
  [ROLES.TRAINEE_LAWYER]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.OPPORTUNITIES_READ,
    PERMISSIONS.APPLICATIONS_SUBMIT,
    PERMISSIONS.PROFILE_EDIT_OWN,
    PERMISSIONS.PROFILE_VIEW_PUBLIC,
  ],
  [ROLES.LAW_GRADUATE]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.OPPORTUNITIES_READ,
    PERMISSIONS.APPLICATIONS_SUBMIT,
    PERMISSIONS.PROFILE_EDIT_OWN,
    PERMISSIONS.PROFILE_VIEW_PUBLIC,
  ],
  [ROLES.LAW_STUDENT]: [
    PERMISSIONS.USERS_READ,
    PERMISSIONS.OPPORTUNITIES_READ,
    PERMISSIONS.APPLICATIONS_SUBMIT,
    PERMISSIONS.PROFILE_EDIT_OWN,
    PERMISSIONS.PROFILE_VIEW_PUBLIC,
  ],
};

// ==================== SECURITY UTILITIES ====================

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) || false;
}

/**
 * Check if role1 has higher or equal authority than role2
 */
export function hasRoleAuthority(role1: Role, role2: Role): boolean {
  return (ROLE_HIERARCHY[role1] || 0) >= (ROLE_HIERARCHY[role2] || 0);
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] || [];
}

/**
 * Validate password strength
 */
export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong' | 'very_strong';
}

export function validatePassword(password: string): PasswordValidationResult {
  const config = SECURITY_CONFIG.password;
  const errors: string[] = [];
  let strengthScore = 0;

  if (password.length < config.minLength) {
    errors.push(`كلمة المرور يجب أن تكون ${config.minLength} أحرف على الأقل`);
  } else {
    strengthScore += 20;
  }

  if (password.length > config.maxLength) {
    errors.push(`كلمة المرور يجب أن لا تتجاوز ${config.maxLength} حرف`);
  }

  if (config.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل');
  } else if (/[A-Z]/.test(password)) {
    strengthScore += 20;
  }

  if (config.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('كلمة المرور يجب أن تحتوي على حرف صغير واحد على الأقل');
  } else if (/[a-z]/.test(password)) {
    strengthScore += 20;
  }

  if (config.requireNumbers && !/\d/.test(password)) {
    errors.push('كلمة المرور يجب أن تحتوي على رقم واحد على الأقل');
  } else if (/\d/.test(password)) {
    strengthScore += 20;
  }

  if (config.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('كلمة المرور يجب أن تحتوي على رمز خاص واحد على الأقل (!@#$%^&*)');
  } else if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    strengthScore += 20;
  }

  // Check for common/blocked patterns
  const lowerPassword = password.toLowerCase();
  for (const pattern of config.blockedPatterns) {
    if (lowerPassword.includes(pattern)) {
      errors.push(`كلمة المرور تحتوي على نمط شائع غير مسموح به`);
      break;
    }
  }

  let strength: PasswordValidationResult['strength'] = 'weak';
  if (strengthScore >= 80) strength = 'very_strong';
  else if (strengthScore >= 60) strength = 'strong';
  else if (strengthScore >= 40) strength = 'medium';

  return {
    isValid: errors.length === 0,
    errors,
    strength,
  };
}

/**
 * Sanitize user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Sanitize but preserve some HTML (for rich text)
 */
export function sanitizeRichText(input: string): string {
  if (typeof input !== 'string') return input;
  
  // Allow basic formatting tags
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/on\w+\s*=\s*'[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}

/**
 * Generate secure random token
 */
export function generateSecureToken(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => chars[byte % chars.length]).join('');
}

/**
 * Generate CSRF Token
 */
export function generateCSRFToken(): string {
  return generateSecureToken(64);
}

/**
 * Validate email format with strict rules
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
}

/**
 * Validate Egyptian phone number
 */
export function validateEgyptianPhone(phone: string): boolean {
  const phoneRegex = /^(\+20|0)?1[0-25][0-9]{8}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

/**
 * IP Address validation and anonymization
 */
export function anonymizeIP(ip: string): string {
  if (!ip) return '';
  
  // For IPv4, mask the last octet
  if (ip.includes('.')) {
    const parts = ip.split('.');
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
    }
  }
  
  // For IPv6, mask the last 64 bits
  if (ip.includes(':')) {
    const parts = ip.split(':');
    if (parts.length >= 4) {
      return parts.slice(0, 4).join(':') + '::';
    }
  }
  
  return ip;
}

/**
 * Detect suspicious activity patterns
 */
interface SuspiciousActivity {
  isSuspicious: boolean;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  reasons: string[];
}

export function detectSuspiciousActivity(
  userAgent: string | null,
  ipAddress: string,
  requestCount: number,
  timeWindowMs: number
): SuspiciousActivity {
  const reasons: string[] = [];
  let riskLevel: SuspiciousActivity['riskLevel'] = 'low';

  // Check for bot-like user agents
  const botPatterns = /bot|crawler|spider|scraper|curl|wget|python|java|go-http/i;
  if (userAgent?.match(botPatterns)) {
    reasons.push('User agent يشبه البوت');
    riskLevel = 'medium';
  }

  // Check for rapid requests (potential DDoS or brute force)
  const requestsPerMinute = requestCount / (timeWindowMs / 60000);
  if (requestsPerMinute > 60) { // More than 1 per second
    reasons.push('معدل طلبات مرتفع جداً');
    riskLevel = 'critical';
  } else if (requestsPerMinute > 10) {
    reasons.push('معدل طلبات مرتفع');
    riskLevel = 'high';
  }

  // Check for known proxy/VPN indicators
  const proxyPatterns = /proxy|vpn|tor|anonymous/i;
  if (userAgent?.match(proxyPatterns)) {
    reasons.push('قد يكون استخدام proxy أو VPN');
    riskLevel = riskLevel === 'low' ? 'medium' : riskLevel;
  }

  return {
    isSuspicious: reasons.length > 0,
    riskLevel,
    reasons,
  };
}
