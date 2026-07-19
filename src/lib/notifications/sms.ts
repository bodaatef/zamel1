import axios from 'axios'
import { db } from '@/lib/db'

// ==================== SMS CONFIGURATION ====================
interface SmsProvider {
  name: string
  apiUrl: string
  apiKey: string
  senderName: string
}

// Supported SMS providers for Egypt
const SMS_PROVIDERS: Record<string, SmsProvider> = {
  // SMS Misr (Popular Egyptian provider)
  smsmisr: {
    name: 'SMS Misr',
    apiUrl: 'https://api.smsmisr.com/public/api/SendSMS',
    apiKey: process.env.SMS_MISR_API_KEY || '',
    senderName: process.env.SMS_SENDER_NAME || 'Zameel'
  },
  
  // Twilio (International)
  twilio: {
    name: 'Twilio',
    apiUrl: `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
    apiKey: `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`,
    senderName: process.env.TWILIO_PHONE_NUMBER || ''
  },
  
  // Vodafone SMS API
  vodafone: {
    name: 'Vodafone',
    apiUrl: 'https://bsms.vodafone.com.eg:9090/SendSMS',
    apiKey: process.env.VODAFONE_SMS_API_KEY || '',
    senderName: process.env.SMS_SENDER_NAME || 'Zameel'
  },
  
  // Taqnyat (Egyptian provider)
  taqnyat: {
    name: 'Taqnyat',
    apiUrl: 'https://api.taqnyat.sa/v1/sendsms',
    apiKey: process.env.TAQNYAT_API_KEY || '',
    senderName: process.env.SMS_SENDER_NAME || 'Zameel'
  }
}

// Active provider (set via environment variable)
const ACTIVE_PROVIDER = process.env.SMS_PROVIDER || 'smsmisr'

// ==================== TYPES ====================
export interface SmsMessage {
  to: string // Phone number in international format (+20XXXXXXXXXX)
  message: string
  type?: 'transactional' | 'promotional' | 'otp'
}

export interface SmsResponse {
  success: boolean
  messageId?: string
  error?: string
  provider?: string
}

// ==================== PHONE NUMBER UTILITIES ====================
/**
 * Format Egyptian phone number to international format
 */
export function formatPhoneNumber(phone: string): string {
  // Remove all non-digit characters
  let cleaned = phone.replace(/\D/g, '')
  
  // Remove leading 0 if present and add Egypt code
  if (cleaned.startsWith('0')) {
    cleaned = '+20' + cleaned.substring(1)
  } else if (!cleaned.startsWith('+')) {
    cleaned = '+20' + cleaned
  }
  
  return cleaned
}

/**
 * Validate Egyptian phone number
 */
export function isValidEgyptianPhone(phone: string): boolean {
  const formatted = formatPhoneNumber(phone)
  const egyptianRegex = /^\+201[0-25]\d{8}$/
  return egyptianRegex.test(formatted)
}

// ==================== SMS TEMPLATES ====================

/**
 * OTP verification SMS
 */
export function getOtpSms(otp: string, userName?: string): string {
  const greeting = userName ? `عزيزي ${userName}،` : 'عزيزي،'
  return `${greeting}\n\nرمز التحقق الخاص بك في منصة زميل:\n\n🔐 ${otp}\n\nصالح لمدة 5 دقائق فقط\n\nلا تشارك هذا الرقم مع أحد`
}

/**
 * Consultation reminder SMS
 */
export function getConsultationReminderSms(
  lawyerName: string,
  date: string,
  time: string
): string {
  return `⏰ تذكير من زميل\n\nلديك استشارة مع المحامي ${lawyerName}\nالتاريخ: ${date}\nالوقت: ${time}\n\nيمكنك الدخول من التطبيق الآن`
}

/**
 * Payment confirmation SMS
 */
export function getPaymentConfirmationSms(amount: number, serviceName: string): string {
  return `✅ تم استلام دفعتك بنجاح!\n\nالمبلغ: ${amount} ج.م\nالخدمة: ${serviceName}\n\nشكراً لاستخدامك منصة زميل 🙏`
}

/**
 * New application notification SMS (for lawyers)
 */
export function getNewApplicationSms(applicantName: string, opportunityTitle: string): string {
  return `📩 طلب جديد!\n\n${applicantName} تقدم لفرصة: "${opportunityTitle}"\n\nراجع الطلب من لوحة التحكم - زميل`
}

/**
 * Welcome SMS
 */
export function getWelcomeSms(userName?: string): string {
  const greeting = userName ? `${userName}` : ''
  return `مرحباً بك في منصة زميل! 🎉\n\nتم تسجيلك بنجاح.\nابدأ بإنشاء ملفك الشخصي والاستفادة من جميع المميزات.\n\nزميل - منصة المحامين المصريين`
}

// ==================== PROVIDER IMPLEMENTATIONS ====================

/**
 * Send SMS via SMS Misr
 */
async function sendViaSmsMisr(message: SmsMessage): Promise<SmsResponse> {
  try {
    const provider = SMS_PROVIDERS.smsmisr
    
    const response = await axios.post(provider.apiUrl, null, {
      params: {
        username: process.env.SMS_MISR_USERNAME || '',
        password: process.env.SMS_MISR_PASSWORD || '',
        language: '2', // 1 for English, 2 for Arabic
        sender: provider.senderName,
        mobile: formatPhoneNumber(message.to),
        message: message.message
      }
    })

    const data = response.data
    
    if (data.code === '1901' || data.type === 'success') {
      return {
        success: true,
        messageId: data.id || data.SMSID?.toString(),
        provider: 'smsmisr'
      }
    }

    return {
      success: false,
      error: data.message || 'Failed to send SMS',
      provider: 'smsmisr'
    }
  } catch (error) {
    console.error('[SMS] SMS Misr error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'SMS Misr error',
      provider: 'smsmisr'
    }
  }
}

/**
 * Send SMS via Twilio
 */
async function sendViaTwilio(message: SmsMessage): Promise<SmsResponse> {
  try {
    const provider = SMS_PROVIDERS.twilio
    
    const response = await axios.post(
      provider.apiUrl,
      new URLSearchParams({
        To: formatPhoneNumber(message.to),
        From: provider.senderName,
        Body: message.message
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic Buffer.from(provider.apiKey).toString('base64')}`
        }
      }
    )

    if (response.data.sid) {
      return {
        success: true,
        messageId: response.data.sid,
        provider: 'twilio'
      }
    }

    return {
      success: false,
      error: response.data.message || 'Twilio error',
      provider: 'twilio'
    }
  } catch (error) {
    console.error('[SMS] Twilio error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Twilio error',
      provider: 'twilio'
    }
  }
}

/**
 * Send SMS via Taqnyat
 */
async function sendViaTaqnyat(message: SmsMessage): Promise<SmsResponse> {
  try {
    const provider = SMS_PROVIDERS.taqnyat
    
    const response = await axios.post(provider.apiUrl, {
      recipients: [formatPhoneNumber(message.to)],
      body: message.message,
      sender: provider.senderName
    }, {
      headers: {
        'Authorization': `Bearer ${provider.apiKey}`,
        'Content-Type': 'application/json'
      }
    })

    if (response.data.sent || response.data.code === 200) {
      return {
        success: true,
        messageId: response.data.messageId,
        provider: 'taqnyat'
      }
    }

    return {
      success: false,
      error: response.data.message || 'Taqnyat error',
      provider: 'taqnyat'
    }
  } catch (error) {
    console.error('[SMS] Taqnyat error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Taqnyat error',
      provider: 'taqnyat'
    }
  }
}

// ==================== MAIN SEND FUNCTION ====================

/**
 * Send SMS message using configured provider
 */
export async function sendSms(message: SmsMessage): Promise<SmsResponse> {
  try {
    // Validate phone number
    if (!isValidEgyptianPhone(message.to)) {
      return {
        success: false,
        error: 'رقم الهاتف غير صالح'
      }
    }

    // Truncate message if too long (SMS limit is usually 160 chars for Latin, 70 for Arabic)
    const maxLength = /[\u0600-\u06FF]/.test(message.message) ? 70 : 160
    let finalMessage = message.message
    if (finalMessage.length > maxLength) {
      console.warn(`[SMS] Message truncated from ${finalMessage.length} to ${maxLength} chars`)
      finalMessage = message.message.substring(0, maxLength)
    }

    // Route to appropriate provider
    let result: SmsResponse

    switch (ACTIVE_PROVIDER) {
      case 'twilio':
        result = await sendViaTwilio({ ...message, message: finalMessage })
        break
      
      case 'taqnyat':
        result = await sendViaTaqnyat({ ...message, message: finalMessage })
        break
      
      case 'smsmisr':
      default:
        result = await sendViaSmsMisr({ ...message, message: finalMessage })
        break
    }

    // Log SMS to database
    try {
      await db.smsLog.create({
        data: {
          to: message.to,
          message: finalMessage,
          status: result.success ? 'sent' : 'failed',
          provider: ACTIVE_PROVIDER,
          messageId: result.messageId,
          error: result.error,
          sentAt: new Date()
        }
      })
    } catch (logError) {
      console.error('[SMS] Failed to log:', logError)
    }

    console.log(`[SMS] ${result.success ? 'Sent' : 'Failed'} to ${message.to} via ${result.provider}`)
    
    return result
  } catch (error) {
    console.error('[SMS] Send error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error sending SMS'
    }
  }
}

/**
 * Send bulk SMS with rate limiting
 */
export async function sendBulkSms(
  messages: SmsMessage[],
  delayMs: number = 2000 // Delay between each SMS (to avoid rate limits)
): Promise<{ sent: number; failed: number; errors: Array<{ to: string; error: string }> }> {
  const results = { sent: 0, failed: 0, errors: [] as Array<{ to: string; error: string }> }
  
  for (const msg of messages) {
    const result = await sendSms(msg)
    
    if (result.success) {
      results.sent++
    } else {
      results.failed++
      results.errors.push({ to: msg.to, error: result.error || 'Unknown error' })
    }
    
    // Rate limiting delay
    if (delayMs > 0 && messages.indexOf(msg) < messages.length - 1) {
      await new Promise(resolve => setTimeout(resolve, delayMs))
    }
  }
  
  console.log(`[SMS] Bulk send complete: ${results.sent} sent, ${results.failed} failed`)
  return results
}

/**
 * Send OTP verification code
 */
export async function sendOtp(phone: string, otp: string, userName?: string): Promise<SmsResponse> {
  return sendSms({
    to: phone,
    message: getOtpSms(otp, userName),
    type: 'otp'
  })
}

// Export utilities and config
export { SMS_PROVIDERS, ACTIVE_PROVIDER, formatPhoneNumber, isValidEgyptianPhone }
