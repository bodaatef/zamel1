/**
 * Password Hashing & Verification Utilities
 * أدوات تشفير والتحقق من كلمات المرور
 * 
 * PRODUCTION-READY: Uses bcrypt with proper security settings
 */

import bcrypt from 'bcryptjs'

// ==================== CONFIGURATION ====================

const BCRYPT_CONFIG = {
  // Salt rounds (higher = more secure but slower)
  // 12 is recommended minimum for 2024+
  saltRounds: 12,
  
  // Minimum password length
  minLength: 8,
  
  // Maximum password length (bcrypt max is 72 bytes)
  maxLength: 128,
}

// ==================== PASSWORD HASHING ====================

/**
 * Hash a password using bcrypt
 * تشفير كلمة المرور باستخدام bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  // Validate password length
  if (password.length < BCRYPT_CONFIG.minLength) {
    throw new Error(`Password must be at least ${BCRYPT_CONFIG.minLength} characters`)
  }
  
  if (password.length > BCRYPT_CONFIG.maxLength) {
    throw new Error(`Password must not exceed ${BCRYPT_CONFIG.maxLength} characters`)
  }
  
  return await bcrypt.hash(password, BCRYPT_CONFIG.saltRounds)
}

/**
 * Verify a password against its hash
 * التحقق من كلمة المرور مقابل الهاش
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, hash)
  } catch (error) {
    console.error('[Password] Verification error:', error)
    return false
  }
}

/**
 * Check if a password needs rehashing (e.g., if cost factor increased)
 * التحقق مما إذا كانت كلمة المرور تحتاج إعادة تشفير
 */
export async function needsRehash(hash: string): Promise<boolean> {
  try {
    const rounds = bcrypt.getRounds(hash)
    return rounds < BCRYPT_CONFIG.saltRounds
  } catch {
    return true // If we can't read rounds, rehash
  }
}

// ==================== PASSWORD GENERATION (for testing/reset) ====================

/**
 * Generate a secure random password
 * إنشاء كلمة مرور عشوائية آمنة
 */
export function generateSecurePassword(length: number = 16): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const lowercase = 'abcdefghijklmnopqrstuvwxyz'
  const numbers = '0123456789'
  const special = '!@#$%^&*()_+-=[]{}|;:,.<>?'
  
  const allChars = uppercase + lowercase + numbers + special
  const array = new Uint8Array(length)
  crypto.getRandomValues(array)
  
  let password = ''
  for (let i = 0; i < length; i++) {
    password += allChars[array[i] % allChars.length]
  }
  
  // Ensure password has at least one of each type
  password = password.replace(/./, uppercase[array[0] % uppercase.length], 0)
  password = password.replace(/./, lowercase[array[1] % lowercase.length], 1)
  password = password.replace(/./, numbers[array[2] % numbers.length], 2)
  password = password.replace(/./, special[array[3] % special.length], 3)
  
  return password
}

// ==================== PASSWORD STRENGTH ANALYSIS ====================

export interface PasswordStrengthResult {
  score: number // 0-100
  strength: 'very_weak' | 'weak' | 'fair' | 'strong' | 'very strong'
  feedback: string[]
  crackTimeEstimate: string
}

/**
 * Analyze password strength
 * تحليل قوة كلمة المرور
 */
export function analyzePasswordStrength(password: string): PasswordStrengthResult {
  let score = 0
  const feedback: string[] = []
  
  // Length checks
  if (password.length >= 8) score += 20
  else feedback.push('استخدم 8 أحرف على الأقل')
  
  if (password.length >= 12) score += 10
  if (password.length >= 16) score += 10
  
  // Character variety
  if (/[a-z]/.test(password)) {
    score += 10
  } else {
    feedback.push('أضف حروفاً صغيرة')
  }
  
  if (/[A-Z]/.test(password)) {
    score += 10
  } else {
    feedback.push('أضف حروفاً كبيرة')
  }
  
  if (/\d/.test(password)) {
    score += 10
  } else {
    feedback.push('أضف أرقاماً')
  }
  
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score += 15
  } else {
    feedback.push('أضف رموزاً خاصة')
  }
  
  // Pattern checks
  if (/^\d+$/.test(password)) {
    score -= 20
    feedback.push('تجنب استخدام أرقام فقط')
  }
  
  if (/(.)\1{2,}/.test(password)) {
    score -= 15
    feedback.push('تجنب تكرار الحروف')
  }
  
  if (/(123|abc|qwe)/i.test(password)) {
    score -= 10
    feedback.push('تجنب الأنماط الشائعة')
  }
  
  // Common passwords check
  const commonPasswords = [
    'password', '123456', 'qwerty', 'admin', 'letmein',
    'welcome', 'monkey', 'dragon', 'master', 'login'
  ]
  
  if (commonPasswords.includes(password.toLowerCase())) {
    score = 0
    feedback.push('هذه كلمة مرور شائعة جداً')
  }
  
  // Ensure score is within bounds
  score = Math.max(0, Math.min(100, score))
  
  // Determine strength level
  let strength: PasswordStrengthResult['strength']
  if (score < 20) strength = 'very_weak'
  else if (score < 40) strength = 'weak'
  else if (score < 60) strength = 'fair'
  else if (score < 80) strength = 'strong'
  else strength = 'very strong'
  
  // Estimate crack time (very rough approximation)
  let crackTimeEstimate = 'فورية'
  if (score >= 80) crackTimeEstimate = 'قرون'
  else if (score >= 60) crackTimeEstimate = 'قرون'
  else if (score >= 40) crackTimeEstimate = 'سنوات'
  else if (score >= 20) crackTimeEstimate = 'أيام'
  
  return { score, strength, feedback, crackTimeEstimate }
}

// ==================== EXPORTS ====================

export default {
  hashPassword,
  verifyPassword,
  needsRehash,
  generateSecurePassword,
  analyzePasswordStrength,
}
