/**
 * 🔒 Security Utilities - Production Ready
 * أدوات أمان محسنة للإنتاج
 */

import crypto from 'crypto'
import bcrypt from 'bcryptjs'

// ==================== CONSTANTS ====================

// Password hashing
const SALT_ROUNDS = 12

// Token generation
const TOKEN_BYTES = 32
const OTP_LENGTH = 6

// Timing safe comparison buffer size
const TIMING_SAFE_BUFFER = 64

// ==================== PASSWORD UTILITIES ====================

/**
 * Hash password securely using bcrypt
 * تشفير كلمة المرور بشكل آمن
 */
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, SALT_ROUNDS)
}

/**
 * Verify password against hash
 * التحقق من كلمة المرور
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash)
}

/**
 * Validate password strength
 * التحقق من قوة كلمة المرور
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean
  strength: number // 0-100
  errors: string[]
} {
  const errors: string[] = []
  let strength = 0

  // Length check
  if (password.length < 8) {
    errors.push('يجب أن تكون كلمة المرور 8 أحرف على الأقل')
  } else if (password.length >= 12) {
    strength += 25
  } else {
    strength += 15
  }

  // Uppercase
  if (/[A-Z]/.test(password)) {
    strength += 15
  } else {
    errors.push('يجب أن تحتوي على حرف كبير واحد على الأقل')
  }

  // Lowercase
  if (/[a-z]/.test(password)) {
    strength += 15
  } else {
    errors.push('يجب أن تحتوي على حرف صغير واحد على الأقل')
  }

  // Numbers
  if (/\d/.test(password)) {
    strength += 15
  } else {
    errors.push('يجب أن تحتوي على رقم واحد على الأقل')
  }

  // Special characters
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    strength += 20
  } else {
    errors.push('يجب أن تحتوي على رمز خاص واحد على الأقل (!@#$%^&*)')
  }

  // Common patterns (deduct points)
  const commonPatterns = [
    /123456/, /password/, /qwerty/, /admin/, /letmein/,
    /welcome/, /monkey/, /dragon/, /master/, /abc123/
  ]
  
  for (const pattern of commonPatterns) {
    if (pattern.test(password.toLowerCase())) {
      strength -= 30
      errors.push('كلمة المرور شائعة جداً')
      break
    }
  }

  // Sequential characters
  if (/(.)\1{2,}/.test(password)) {
    strength -= 10
    errors.push('لا تستخدم أحرف متكررة')
  }

  return {
    isValid: errors.length === 0 && strength >= 60,
    strength: Math.max(0, Math.min(100, strength)),
    errors
  }
}

// ==================== CRYPTOGRAPHIC UTILITIES ====================

/**
 * Generate cryptographically secure random ID
 * توليد معرف عشوائي آمن
 */
export function generateSecureId(length: number = 24): string {
  return crypto.randomBytes(Math.ceil(length / 2))
    .toString('hex')
    .slice(0, length)
}

/**
 * Generate UUID v4
 * توليد UUID فريد
 */
export function generateUUID(): string {
  return crypto.randomUUID()
}

/**
 * Generate secure random token
 * توليد توكن آمن
 */
export function generateToken(bytes: number = TOKEN_BYTES): string {
  return crypto.randomBytes(bytes).toString('hex')
}

/**
 * Generate OTP code
 * توليد رمز التحقق
 */
export function generateOTP(length: number = OTP_LENGTH): string {
  const min = Math.pow(10, length - 1)
  const max = Math.pow(10, length) - 1
  const bytes = crypto.randomBytes(4)
  const randomValue = bytes.readUInt32BE(0) % (max - min + 1) + min
  return randomValue.toString().padStart(length, '0')
}

/**
 * Generate HMAC signature
 * توليد توقيع HMAC
 */
export function generateHMAC(data: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('hex')
}

/**
 * Verify HMAC signature
 * التحقق من توقيع HMAC
 */
export function verifyHMAC(data: string, signature: string, secret: string): boolean {
  const expectedSignature = generateHMAC(data, secret)
  return timingSafeEqual(signature, expectedSignature)
}

// ==================== TIMING-SAFE COMPARISONS ====================

/**
 * Timing-safe string comparison
 * مقارنة آمنة من هجمات التوقيت
 */
export function timingSafeEqual(a: string, b: string): boolean {
  // Quick length check first
  if (a.length !== b.length) {
    return false
  }

  // Use constant-time comparison
  return crypto.timingSafeEqual(
    Buffer.from(a.padEnd(TIMING_SAFE_BUFFER, '0'), 'utf8'),
    Buffer.from(b.padEnd(TIMING_SAFE_BUFFER, '0'), 'utf8')
  )
}

/**
 * Timing-safe token comparison
 * مقارنة توكنات آمنة
 */
export function timingSafeTokenCompare(tokenA: string, tokenB: string): boolean {
  return timingSafeEqual(
    tokenA.replace(/\s/g, ''),
    tokenB.replace(/\s/g, '')
  )
}

// ==================== INPUT SANITIZATION ====================

/**
 * Sanitize string input (XSS Prevention)
 * تنظيف المدخلات النصية
 */
export function sanitizeInput(input: string | null | undefined): string {
  if (!input) return ''
  
  return input
    // Remove null bytes
    .replace(/\0/g, '')
    // Escape HTML special characters
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    // Remove control characters except newlines and tabs
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    // Trim whitespace
    .trim()
}

/**
 * Sanitize rich text (allow some HTML tags)
 * تنظيف النص الغني (يسمح ببعض الوسوم)
 */
export function sanitizeRichText(input: string): string {
  if (!input) return ''
  
  // Allow basic formatting tags
  const allowedTags = ['b', 'i', 'u', 'strong', 'em', 'p', 'br', 'ul', 'ol', 'li', 'a']
  
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove scripts
    .replace(/on\w+="[^"]*"/gi, '') // Remove event handlers
    .replace(/javascript:/gi, '') // Remove javascript protocol
    .replace(/data:\w+\/[\w]+;base64,[^"]*/gi, '') // Remove data URIs
}

/**
 * Sanitize email address
 * تنظيف البريد الإلكتروني
 */
export function sanitizeEmail(email: string): string {
  return email.toLowerCase().trim().replace(/[^\w.@+-]/g, '')
}

/**
 * Sanitize phone number (Egyptian format)
 * تنظيف رقم الهاتف المصري
 */
export function sanitizePhone(phone: string): string {
  return phone.replace(/[\s\-().]/g, '').replace(/^\+?20?/, '')
}

/**
 * Validate Egyptian phone number
 * التحقق من رقم الهاتف المصري
 */
export function isValidEgyptianPhone(phone: string): boolean {
  const cleaned = sanitizePhone(phone)
  return /^01[0-25]\d{8}$/.test(cleaned)
}

// ==================== SQL INJECTION PREVENTION ====================

/**
 * Check for potential SQL injection patterns
 * التحقق من أنماط حقن SQL
 */
export function detectSQLInjection(input: string): boolean {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE|TRUNCATE)\b)/gi,
    /(--|\#|\/\*)/, // Comments
    /('\s*(OR|AND)\s*'.*'=')/gi, // OR 1='1'
    /(;\s*(SELECT|INSERT|UPDATE|DELETE))/gi,
    /(\bEXEC\b|\bEXECUTE\b)/gi,
    /(CONCAT|CHAR|HEX|UNHEX)\s*\(/gi
  ]
  
  return sqlPatterns.some(pattern => pattern.test(input))
}

// ==================== BOT/ABUSE DETECTION ====================

/**
 * Detect suspicious activity patterns
 * اكتشاف أنماط مشبوهة
 */
export interface SuspiciousActivityResult {
  isSuspicious: boolean
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  reasons: string[]
  score: number // 0-100
}

export function detectSuspiciousActivity(
  userAgent?: string | null,
  ipAddress?: string | null,
  requestCount: number = 1,
  timeWindowMs: number = 60000
): SuspiciousActivityResult {
  const reasons: string[] = []
  let score = 0
  
  // Check for bot user agents
  const botPatterns = [
    /bot/i, /crawler/i, /spider/i, /scraper/i,
    /curl/i, /wget/i, /python/i, /java/i,
    /go-http/i, /httpclient/i, /postman/i
  ]
  
  if (userAgent && botPatterns.some(pattern => pattern.test(userAgent))) {
    reasons.push('Bot User-Agent detected')
    score += 40
  }
  
  // Check for missing user agent
  if (!userAgent || userAgent.length < 20) {
    reasons.push('Missing or suspiciously short User-Agent')
    score += 20
  }
  
  // Rate analysis
  const requestsPerSecond = (requestCount / timeWindowMs) * 1000
  
  if (requestsPerSecond > 100) {
    reasons.push(`Extremely high rate: ${Math.round(requestsPerSecond)} req/s`)
    score += 50
  } else if (requestsPerSecond > 30) {
    reasons.push(`High rate: ${Math.round(requestsPerSecond)} req/s`)
    score += 30
  } else if (requestsPerSecond > 10) {
    reasons.push(`Elevated rate: ${Math.round(requestsPerSecond)} req/s`)
    score += 15
  }
  
  // IP-based checks
  if (ipAddress) {
    // Private/internal IPs are usually fine
    if (/^(127\.|10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/.test(ipAddress)) {
      // Internal IP - no penalty
    } else if (ipAddress.startsWith('0.') || ipAddress.startsWith('255.')) {
      reasons.push('Invalid IP address format')
      score += 30
    }
  }
  
  // Determine risk level
  let riskLevel: SuspiciousActivityResult['riskLevel'] = 'low'
  
  if (score >= 70) {
    riskLevel = 'critical'
  } else if (score >= 50) {
    riskLevel = 'high'
  } else if (score >= 30) {
    riskLevel = 'medium'
  }
  
  return {
    isSuspicious: score >= 30,
    riskLevel,
    reasons,
    score: Math.min(100, score)
  }
}

// ==================== ANONYMIZATION ====================

/**
 * Anonymize IP address (for logging)
   إخفاء عنوان IP للتسجيل
 */
export function anonymizeIP(ip: string): string {
  if (!ip) return 'unknown'
  
  const parts = ip.split('.')
  if (parts.length !== 4) return ip
  
  // Keep first two octets, mask the rest
  return `${parts[0]}.${parts[1]}.xxx.xxx`
}

/**
 * Mask email for display
 * إخفاء البريد للعرض
 */
export function maskEmail(email: string): string {
  const [localPart, domain] = email.split('@')
  if (!domain) return email
  
  const maskedLocal = localPart.length > 2 
    ? localPart[0] + '*'.repeat(localPart.length - 2) + localPart[localPart.length - 1]
    : '*'.repeat(localPart.length)
  
  return `${maskedLocal}@${domain}`
}

/**
 * Mask sensitive data
 * إخفاء البيانات الحساسة
 */
export function maskSensitive(data: string, visibleChars: number = 4): string {
  if (data.length <= visibleChars) return '*'.repeat(data.length)
  return data.slice(0, visibleChars) + '*'.repeat(data.length - visibleChars)
}

// ==================== RATE LIMITING HELPERS ====================

/**
 * Generate rate limit key
 * توليد مفتاح تحديد المعدل
 */
export function generateRateLimitKey(
  identifier: string,
  action: string,
  windowMs: number = 60000
): string {
  const windowSeconds = Math.ceil(windowMs / 1000)
  return `ratelimit:${action}:${identifier}:${windowSeconds}`
}

/**
 * Parse rate limit value from store
 * تحليل قيمة تحديد المعدل
 */
export interface RateLimitData {
  count: number
  resetTime: number
  createdAt: number
}

export function parseRateLimitData(data: any): RateLimitData | null {
  try {
    if (typeof data === 'string') {
      return JSON.parse(data)
    }
    if (typeof data === 'object' && data !== null) {
      return data as RateLimitData
    }
    return null
  } catch {
    return null
  }
}

// ==================== EXPORTS ====================

export default {
  hashPassword,
  verifyPassword,
  validatePasswordStrength,
  generateSecureId,
  generateUUID,
  generateToken,
  generateOTP,
  generateHMAC,
  verifyHMAC,
  timingSafeEqual,
  timingSafeTokenCompare,
  sanitizeInput,
  sanitizeRichText,
  sanitizeEmail,
  sanitizePhone,
  isValidEgyptianPhone,
  detectSQLInjection,
  detectSuspiciousActivity,
  anonymizeIP,
  maskEmail,
  maskSensitive,
  generateRateLimitKey,
  parseRateLimitData
}
