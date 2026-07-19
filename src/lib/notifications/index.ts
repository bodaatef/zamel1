import { sendEmail, type EmailTemplate } from './email'
import { sendSms, type SmsMessage } from './sms'

// ==================== NOTIFICATION TYPES ====================
export interface NotificationPayload {
  // User info
  userId: string
  userName: string
  userEmail: string
  userPhone?: string
  
  // Notification content
  type: 'welcome' | 'consultation_booked' | 'payment_received' | 'new_application' 
       | 'password_reset' | 'email_verification' | 'otp_verification'
       | 'consultation_reminder' | 'application_status_update'
  
  // Data for templates
  data: Record<string, any>
  
  // Channels to use (default: both)
  channels?: ('email' | 'sms')[]
}

export interface NotificationResult {
  success: boolean
  email?: { sent: boolean; error?: string }
  sms?: { sent: boolean; error?: string }
}

// ==================== NOTIFICATION SERVICE ====================

/**
 * Main notification service - sends notifications via configured channels
 */
export async function sendNotification(payload: NotificationPayload): Promise<NotificationResult> {
  const result: NotificationResult = { success: false }
  const channels = payload.channels || ['email', 'sms']

  // Send email if requested and email available
  if (channels.includes('email') && payload.userEmail) {
    try {
      const template = getEmailTemplate(payload.type, payload)
      const emailResult = await sendEmail(template)
      
      result.email = {
        sent: emailResult.success,
        error: emailResult.error
      }
    } catch (error) {
      result.email = {
        sent: false,
        error: error instanceof Error ? error.message : 'Email sending failed'
      }
    }
  }

  // Send SMS if requested and phone available
  if (channels.includes('sms') && payload.userPhone) {
    try {
      const message = getSmsMessage(payload.type, payload.data)
      const smsResult = await sendSms({
        to: payload.userPhone,
        message,
        type: payload.type === 'otp_verification' ? 'otp' : 'transactional'
      })
      
      result.sms = {
        sent: smsResult.success,
        error: smsResult.error
      }
    } catch (error) {
      result.sms = {
        sent: false,
        error: error instanceof Error ? error.message : 'SMS sending failed'
      }
    }
  }

  // Consider successful if at least one channel succeeded
  result.success = (result.email?.sent || false) || (result.sms?.sent || false)

  return result
}

// ==================== TEMPLATE HELPERS ====================

function getEmailTemplate(type: NotificationPayload['type'], payload: NotificationPayload): EmailTemplate {
  switch (type) {
    case 'welcome':
      const { getWelcomeEmail } = require('./email')
      return getWelcomeEmail({
        userName: payload.userName,
        userEmail: payload.userEmail,
        ...payload.data
      })
    
    case 'consultation_booked':
      const { getConsultationConfirmationEmail } = require('./email')
      return getConsultationConfirmationEmail({
        userName: payload.userName,
        userEmail: payload.userEmail,
        ...payload.data
      })
    
    case 'payment_received':
      const { getPaymentReceivedEmail } = require('./email')
      return getPaymentReceivedEmail({
        userName: payload.userName,
        userEmail: payload.userEmail,
        ...payload.data
      })
    
    case 'new_application':
      const { getNewApplicationEmail } = require('./email')
      return getNewApplicationEmail({
        userName: payload.userName,
        userEmail: payload.userEmail,
        ...payload.data
      })
    
    case 'password_reset':
      const { getPasswordResetEmail } = require('./email')
      return getPasswordResetEmail({
        userName: payload.userName,
        userEmail: payload.userEmail,
        ...payload.data
      })
    
    case 'email_verification':
      const { getVerificationEmail } = require('./email')
      return getVerificationEmail({
        userName: payload.userName,
        userEmail: payload.userEmail,
        ...payload.data
      })
    
    default:
      throw new Error(`Unknown email template type: ${type}`)
  }
}

function getSmsMessage(type: NotificationPayload['type'], data: Record<string, any>): string {
  switch (type) {
    case 'welcome':
      const { getWelcomeSms } = require('./sms')
      return getWelcomeSms(data.userName)
    
    case 'otp_verification':
      const { getOtpSms } = require('./sms')
      return getOtpSms(data.otp, data.userName)
    
    case 'consultation_reminder':
      const { getConsultationReminderSms } = require('./sms')
      return getConsultationReminderSms(data.lawyerName, data.date, data.time)
    
    case 'payment_received':
      const { getPaymentConfirmationSms } = require('./sms')
      return getPaymentConfirmationSms(data.amount, data.serviceName)
    
    case 'new_application':
      const { getNewApplicationSms } = require('./sms')
      return getNewApplicationSms(data.applicantName, data.opportunityTitle)
    
    default:
      return data.message || 'إشعار جديد من منصة زميل'
  }
}

// ==================== BULK NOTIFICATIONS ====================

/**
 * Send notifications to multiple users
 */
export async function sendBulkNotifications(
  payloads: NotificationPayload[],
  options?: { delayMs?: number; parallel?: number }
): Promise<{ total: number; sent: number; failed: number }> {
  const results = { total: payloads.length, sent: 0, failed: 0 }
  const delayMs = options?.delayMs || 1000
  
  for (const payload of payloads) {
    try {
      const result = await sendNotification(payload)
      if (result.success) {
        results.sent++
      } else {
        results.failed++
      }
    } catch (error) {
      console.error('[Notification] Failed:', error)
      results.failed++
    }
    
    // Add delay between notifications
    if (delayMs > 0 && payloads.indexOf(payload) < payloads.length - 1) {
      await new Promise(resolve => setTimeout(resolve, delayMs))
    }
  }
  
  console.log(`[Notification] Bulk complete: ${results.sent}/${results.total} sent`)
  return results
}

// Export types
export type { EmailTemplate, SmsMessage }
