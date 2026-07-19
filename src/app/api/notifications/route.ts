import { NextRequest, NextResponse } from 'next/server'
import { sendOtp } from '@/lib/notifications/sms'
import { sendEmail } from '@/lib/notifications/email'
import { sendNotification } from '@/lib/notifications/index'
import { db } from '@/lib/db'

// POST /api/notifications/send - Send a notification
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, userId, channels = ['email', 'sms'], data } = body

    // Validate required fields
    if (!type || !userId) {
      return NextResponse.json(
        { error: 'نوع الإشعار ومعرف المستخدم مطلوبان' },
        { status: 400 }
      )
    }

    // Get user details
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'المستخدم غير موجود' },
        { status: 404 }
      )
    }

    // Send notification based on type
    let result

    switch (type) {
      case 'otp':
        // Send OTP verification code
        if (!data?.phone && !user.phone) {
          return NextResponse.json(
            { error: 'رقم الهاتف مطلوب لإرسال رمز التحقق' },
            { status: 400 }
          )
        }

        const otp = generateOtp()
        
        // Store OTP in database (or Redis in production)
        await db.verificationCode.upsert({
          where: { userId_type: { userId, type: 'sms_otp' } },
          update: {
            code: otp,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
            attempts: 0
          },
          create: {
            userId,
            type: 'sms_otp',
            code: otp,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
          }
        })

        result = await sendOtp(data.phone || user.phone!, otp, user.name)
        
        return NextResponse.json({
          success: result.success,
          message: result.success ? 'تم إرسال رمز التحقق بنجاح' : 'فشل في إرسال الرمز',
          // Don't return actual OTP in production - this is for testing only
          ...(process.env.NODE_ENV === 'development' && { otp })
        })

      case 'email_verification':
        const { getVerificationEmail } = await import('@/lib/notifications/email')
        const token = generateToken()
        
        // Store verification token
        await db.verificationCode.upsert({
          where: { userId_type: { userId, type: 'email_verify' } },
          update: {
            code: token,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
            attempts: 0
          },
          create: {
            userId,
            type: 'email_verify',
            code: token,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
          }
        })

        const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || ''}/auth/verify?token=${token}`
        
        result = await sendEmail(getVerificationEmail({
          userName: user.name,
          userEmail: user.email,
          verificationToken: token,
          verificationUrl: verifyUrl
        }))
        
        return NextResponse.json({
          success: result.success,
          message: result.success ? 'تم إرسال بريد التحقق بنجاح' : 'فشل في إرسال البريد'
        })

      case 'welcome':
        const { getWelcomeEmail } = await import('@/lib/notifications/email')
        const { getWelcomeSms } = await import('@/lib/notifications/sms')
        
        const emailResult = await sendEmail(getWelcomeEmail({
          userName: user.name,
          userEmail: user.email
        }))
        
        let smsResult
        if (channels.includes('sms') && user.phone) {
          const { sendSms } = await import('@/lib/notifications/sms')
          smsResult = await sendSms({
            to: user.phone,
            message: getWelcomeSms(user.name),
            type: 'transactional'
          })
        }
        
        return NextResponse.json({
          success: emailResult.success || smsResult?.success || false,
          email: { sent: emailResult.success },
          sms: { sent: smsResult?.success || false }
        })

      case 'consultation_booked':
        const { getConsultationConfirmationEmail } = await import('@/lib/notifications/email')
        const { getConsultationReminderSms } = await import('@/lib/notifications/sms')
        
        result = await sendEmail(getConsultationConfirmationEmail({
          userName: user.name,
          userEmail: user.email,
          ...data
        }))
        
        if (channels.includes('sms') && user.phone) {
          const { sendSms } = await import('@/lib/notifications/sms')
          await sendSms({
            to: user.phone,
            message: getConsultationReminderSms(
              data.lawyerName,
              data.date,
              data.time
            ),
            type: 'transactional'
          })
        }
        
        return NextResponse.json({
          success: result.success,
          message: 'تم إرسال تأكيد الحجز بنجاح'
        })

      default:
        return NextResponse.json(
          { error: 'نوع الإشعار غير مدعوم' },
          { status: 400 }
        )
    }

  } catch (error) {
    console.error('[Notifications API] Error:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إرسال الإشعار' },
      { status: 500 }
    )
  }
}

// GET /api/notifications - Get user's notifications
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const limit = parseInt(searchParams.get('limit') || '20')

    if (!userId) {
      return NextResponse.json(
        { error: 'معرف المستخدم مطلوب' },
        { status: 400 }
      )
    }

    // Get notifications from database
    const notifications = await db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    // Get unread count
    const unreadCount = await db.notification.count({
      where: { 
        userId,
        isRead: false
      }
    })

    return NextResponse.json({
      notifications,
      unreadCount
    })

  } catch (error) {
    console.error('[Notifications API] Error fetching:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الإشعارات' },
      { status: 500 }
    )
  }
}

// PUT /api/notifications/:id/read - Mark notification as read
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { notificationIds, markAllRead } = body

    if (markAllRead) {
      const { searchParams } = new URL(request.url)
      const userId = searchParams.get('userId')
      
      if (!userId) {
        return NextResponse.json(
          { error: 'معرف المستخدم مطلوب' },
          { status: 400 }
        )
      }

      await db.notification.updateMany({
        where: { userId, isRead: false },
        data: { isRead: true, readAt: new Date() }
      })

      return NextResponse.json({ success: true, message: 'تم تحديد جميع الإشعارات كمقروءة' })
    }

    if (!notificationIds?.length) {
      return NextResponse.json(
        { error: 'معرفات الإشعارات مطلوبة' },
        { status: 400 }
      )
    }

    await db.notification.updateMany({
      where: { id: { in: notificationIds } },
      data: { isRead: true, readAt: new Date() }
    })

    return NextResponse.json({ success: true, message: 'تم تحديث حالة الإشعارات' })

  } catch (error) {
    console.error('[Notifications API] Error updating:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث الإشعارات' },
      { status: 500 }
    )
  }
}

// ==================== UTILITY FUNCTIONS ====================

function generateOtp(): string {
  // Generate 6-digit OTP
  return Math.floor(100000 + Math.random() * 900000).toString()
}

function generateToken(): string {
  // Generate random token for email verification
  return require('crypto').randomBytes(32).toString('hex')
}
