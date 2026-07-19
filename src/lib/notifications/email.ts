import nodemailer from 'nodemailer'
import { db } from '@/lib/db'

// ==================== EMAIL CONFIGURATION ====================
const EMAIL_CONFIG = {
  // SMTP Configuration (use environment variables in production)
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  
  // Authentication
  user: process.env.SMTP_USER || '',
  pass: process.env.SMTP_PASS || '',
  
  // Sender info
  from: {
    name: process.env.EMAIL_FROM_NAME || 'زميل - منصة المحامين',
    address: process.env.EMAIL_FROM_ADDRESS || 'noreply@zameel.eg'
  },
  
  // Reply-to
  replyTo: process.env.REPLY_TO_EMAIL || 'support@zameel.eg'
}

// ==================== TYPES ====================
export interface EmailTemplate {
  to: string
  subject: string
  html: string
  text?: string
  from?: string
  replyTo?: string
  attachments?: Array<{
    filename: string
    content: Buffer | string
    contentType?: string
  }>
}

export interface EmailData {
  userName: string
  userEmail: string
  [key: string]: any
}

// ==================== TRANSPORTER ====================
let transporter: nodemailer.Transporter | null = null

/**
 * Create and cache email transporter
 */
function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: EMAIL_CONFIG.host,
      port: EMAIL_CONFIG.port,
      secure: EMAIL_CONFIG.secure,
      auth: {
        user: EMAIL_CONFIG.user,
        pass: EMAIL_CONFIG.pass
      },
      tls: {
        rejectUnauthorized: false // For development
      }
    })

    // Verify connection
    transporter.verify((error, success) => {
      if (error) {
        console.error('[Email] Transporter verification failed:', error)
      } else {
        console.log('[Email] Server is ready to send messages')
      }
    })
  }

  return transporter
}

// ==================== EMAIL TEMPLATES ====================

/**
 * Welcome email for new users
 */
export function getWelcomeEmail(data: EmailData): EmailTemplate {
  return {
    to: data.userEmail,
    subject: 'مرحباً بك في زميل - منصة المحامين المصريين 🎉',
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #1e40af, #3b82f6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
          .highlight { background: #fef3c7; padding: 15px; border-radius: 5px; margin: 20px 0; border-right: 4px solid #f59e0b; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>👋 مرحباً ${data.userName}!</h1>
            <p>أهلاً بك في عالم القانون الرقمي</p>
          </div>
          
          <div class="content">
            <h2>🎉 تم تسجيلك بنجاح في منصة زميل</h2>
            
            <p>شكراً لانضمامك إلى <strong>زميل</strong> - المنصة الأولى للمحامين وطلاب القانون في مصر.</p>
            
            <div class="highlight">
              <strong>💡 ما يمكنك فعله الآن:</strong>
              <ul style="margin-top: 10px;">
                <li>إنشاء ملفك الشخصي المهني</li>
                <li>البحث عن فرص عمل ومكاتب محاماة</li>
                <li>تقديم الاستشارات القانونية</li>
                <li>التواصل مع زملاء المهنة</li>
              </ul>
            </div>

            <p>ابدأ رحلتك الآن بالضغط على الزر أدناه:</p>
            
            <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://zameel.eg'}" class="button">ابدأ الآن ✨</a>
            
            <p style="margin-top: 20px;">إذا كانت لديك أي أسئلة، لا تتردد في التواصل معنا على <strong>${EMAIL_CONFIG.replyTo}</strong></p>
            
            <div class="footer">
              <p>تم إرسال هذا البريد من زميل © ${new Date().getFullYear()}</p>
              <p><a href="${process.env.NEXT_PUBLIC_APP_URL}">زيار موقعنا</a> | <a href="#">إلغاء الاشتراك</a></p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `مرحباً ${data.userName}!\n\nشكراً لانضمامك إلى منصة زميل.\n\nيمكنك الآن البدء في إنشاء ملفك الشخصي والاستفادة من جميع مميزات المنصة.\n\nزيارة الموقع: ${process.env.NEXT_PUBLIC_APP_URL}`
  }
}

/**
 * Consultation booking confirmation email
 */
export function getConsultationConfirmationEmail(data: EmailData & {
  lawyerName: string
  date: string
  time: string
  type: string
  price: number
}): EmailTemplate {
  return {
    to: data.userEmail,
    subject: '✅ تأكيد حجز استشارة - زميل',
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #059669, #10b981); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px; }
          .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
          .detail-label { color: #6b7280; }
          .detail-value { font-weight: bold; }
          .price { font-size: 24px; color: #059669; text-align: center; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ تم حجز استشارتك بنجاح!</h1>
            <p>${data.userName}</p>
          </div>
          
          <div class="content">
            <h2>تفاصيل الاستشارة</h2>
            
            <div class="details">
              <div class="detail-row">
                <span class="detail-label">المحامي</span>
                <span class="detail-value">${data.lawyerName}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">نوع الاستشارة</span>
                <span class="detail-value">${data.type}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">التاريخ</span>
                <span class="detail-value">${data.date}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">الوقت</span>
                <span class="detail-value">${data.time}</span>
              </div>
            </div>
            
            <div class="price">
              💰 ${data.price} ج.م
            </div>
            
            <p style="text-align: center; color: #6b7280;">
              سيتم إرسال تذكير قبل الموعد بـ ساعة<br>
              يمكنك الدخول إلى الاستشارة من لوحة التحكم
            </p>
            
            <div class="footer">
              <p>زميل - منصة المحامين المصريين</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  }
}

/**
 * Payment received confirmation email
 */
export function getPaymentReceivedEmail(data: EmailData & {
  amount: number
  consultationTitle: string
}): EmailTemplate {
  return {
    to: data.userEmail,
    subject: '💰 تم استلام دفعتك - زميل',
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #7c3aed, #a78bfa); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px; }
          .amount-box { background: #7c3aed; color: white; padding: 25px; border-radius: 10px; text-align: center; margin: 20px 0; }
          .amount { font-size: 36px; font-weight: bold; }
          .info-box { background: #ede9fe; padding: 20px; border-radius: 8px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💰 تم استلام الدفع بنجاح!</h1>
          </div>
          
          <div class="content">
            <p>عزيزي/تي <strong>${data.userName}</strong>,</p>
            
            <p>يسعدنا إعلامك بأنه تم استلام دفعتك بنجاح:</p>
            
            <div class="amount-box">
              <div class="amount">${data.amount} ج.م</div>
              <p style="margin: 0;">${data.consultationTitle}</p>
            </div>
            
            <div class="info-box">
              <strong>📋 الخطوات التالية:</strong>
              <ul style="margin-top: 10px;">
                <li>سيتم تأكيد موعد الاستشارة قريباً</li>
                <li>ستصلك رسالة تذكير قبل الموعد</li>
                <li>يمكنك متابعة الحالة من لوحة التحكم</li>
              </ul>
            </div>
            
            <p>شكراً لثقتك في منصة <strong>زميل</strong>! 🙏</p>
          </div>
        </div>
      </body>
      </html>
    `
  }
}

/**
 * New application notification (for lawyers/offices)
 */
export function getNewApplicationEmail(data: EmailData & {
  applicantName: string
  opportunityTitle: string
  appliedAt: string
}): EmailTemplate {
  return {
    to: data.userEmail,
    subject: `📩 طلب جديد: ${data.applicantName} تقدم لفرصة "${data.opportunityTitle}"`,
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #dc2626, #ef4444); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px; }
          .applicant-card { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-right: 4px solid #dc2626; }
          .button { display: inline-block; background: #dc2626; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📩 لديك طلب جديد!</h1>
          </div>
          
          <div class="content">
            <p>عزيزي/تي <strong>${data.userName}</strong>,</p>
            
            <p>تقدم شخص جديد لفرصة العمل التي نشرتها:</p>
            
            <div class="applicant-card">
              <h3 style="margin: 0 0 10px 0;">${data.opportunityTitle}</h3>
              <p style="margin: 5px 0;"><strong>اسم المتقدم:</strong> ${data.applicantName}</p>
              <p style="margin: 5px 0;"><strong>تاريخ التقديم:</strong> ${data.appliedAt}</p>
            </div>
            
            <p>قم بمراجعة الطلب والرد على المتقدم في أقرب وقت.</p>
            
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/applications" class="button">
              عرض الطلبات 🔍
            </a>
          </div>
        </div>
      </body>
      </html>
    `
  }
}

/**
 * Password reset email
 */
export function getPasswordResetEmail(data: EmailData & {
  resetToken: string
  resetUrl: string
}): EmailTemplate {
  return {
    to: data.userEmail,
    subject: '🔑 إعادة تعيين كلمة المرور - زميل',
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #374151, #6b7280); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px; }
          .warning { background: #fef3c7; padding: 15px; border-radius: 5px; margin: 20px 0; border-right: 4px solid #f59e0b; }
          .button { display: inline-block; background: #374151; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔑 إعادة تعيين كلمة المرور</h1>
          </div>
          
          <div class="content">
            <p>عزيزي/تي <strong>${data.userName}</strong>,</p>
            
            <p>تلقينا طلباً لإعادة تعيين كلمة مرورك. اضغط على الزر أدناه لإنشاء كلمة مرور جديدة:</p>
            
            <a href="${data.resetUrl}" class="button">إعادة تعيين كلمة المرور</a>
            
            <div class="warning">
              ⚠️ <strong>هذا الرابط صالح لمدة ساعة واحدة فقط</strong><br>
              إذا لم تكن أنت من طلب هذا، يرجى تجاهل هذه الرسالة.
            </div>
            
            <p>لأسباب أمنية، لا تشارك هذا الرابط مع أحد.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }
}

/**
 * Account verification email
 */
export function getVerificationEmail(data: EmailData & {
  verificationToken: string
  verificationUrl: string
}): EmailTemplate {
  return {
    to: data.userEmail,
    subject: '✅ تحقق من حسابك - زميل',
    html: `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #0891b2, #22d3ee); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #0891b2; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ تحقق من بريدك الإلكتروني</h1>
          </div>
          
          <div class="content">
            <p>مرحباً <strong>${data.userName}</strong>!</p>
            
            <p>شكراً للتسجيل في منصة <strong>زميل</strong>. يرجى النقر على الزر أدناه للتحقق من بريدك الإلكتروني:</p>
            
            <a href="${data.verificationUrl}" class="button">تحقق من البريد الإلكتروني</a>
            
            <p style="color: #6b7280; margin-top: 20px;">
              أو انسخ هذا الرابط في المتصفح:<br>
              <small>${data.verificationUrl}</small>
            </p>
            
            <p>بعد التحقق، ستتمكن من الوصول إلى جميع مميزات المنصة.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }
}

// ==================== SEND FUNCTIONS ====================

/**
 * Send an email using template
 */
export async function sendEmail(template: EmailTemplate): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const transport = getTransporter()
    
    const mailOptions = {
      from: template.from || `${EMAIL_CONFIG.from.name} <${EMAIL_CONFIG.from.address}>`,
      replyTo: template.replyTo || EMAIL_CONFIG.replyTo,
      to: template.to,
      subject: template.subject,
      html: template.html,
      text: template.text,
      attachments: template.attachments
    }

    const info = await transport.sendMail(mailOptions)
    
    console.log(`[Email] Sent to ${template.to}: ${info.messageId}`)
    
    // Log email to database
    try {
      await db.emailLog.create({
        data: {
          to: template.to,
          subject: template.subject,
          status: 'sent',
          messageId: info.messageId,
          sentAt: new Date()
        }
      })
    } catch (logError) {
      console.error('[Email] Failed to log:', logError)
    }
    
    return {
      success: true,
      messageId: info.messageId
    }
  } catch (error) {
    console.error('[Email] Failed to send:', error)
    
    // Log failed email
    try {
      await db.emailLog.create({
        data: {
          to: template.to,
          subject: template.subject,
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
          sentAt: new Date()
        }
      })
    } catch (logError) {
      console.error('[Email] Failed to log error:', logError)
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send email'
    }
  }
}

/**
 * Send bulk emails (with rate limiting)
 */
export async function sendBulkEmails(
  templates: EmailTemplate[],
  delayMs: number = 1000 // Delay between each email
): Promise<{ sent: number; failed: number; errors: string[] }> {
  const results = { sent: 0, failed: 0, errors: [] as string[] }
  
  for (const template of templates) {
    const result = await sendEmail(template)
    
    if (result.success) {
      results.sent++
    } else {
      results.failed++
      results.errors.push(`${template.to}: ${result.error}`)
    }
    
    // Rate limiting delay
    if (delayMs > 0 && templates.indexOf(template) < templates.length - 1) {
      await new Promise(resolve => setTimeout(resolve, delayMs))
    }
  }
  
  console.log(`[Email] Bulk send complete: ${results.sent} sent, ${results.failed} failed`)
  return results
}

// Export configuration
export { EMAIL_CONFIG }
