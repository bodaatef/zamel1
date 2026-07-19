import { NextRequest, NextResponse } from 'next/server'
import { 
  processCardPayment, 
  processWalletPayment, 
  processFawryPayment,
  calculateCommission,
  formatAmount,
  type PaymentData
} from '@/lib/payments/paymob'
import { db } from '@/lib/db'

// POST /api/payments/create - Create a new payment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, consultationId, ...paymentData } = body

    // Validate required fields
    if (!type || !['card', 'wallet', 'fawry'].includes(type)) {
      return NextResponse.json(
        { error: 'نوع الدفع غير صالح' },
        { status: 400 }
      )
    }

    // If this is a consultation payment, get details and calculate commission
    let finalPaymentData: PaymentData

    if (consultationId) {
      const consultation = await db.consultation.findUnique({
        where: { id: consultationId },
        include: { lawyer: true }
      })

      if (!consultation) {
        return NextResponse.json(
          { error: 'الاستشارة غير موجودة' },
          { status: 404 }
        )
      }

      if (consultation.status === 'paid') {
        return NextResponse.json(
          { error: 'تم دفع هذه الاستشارة مسبقاً' },
          { status: 400 }
        )
      }

      const commission = calculateCommission(consultation.price)

      finalPaymentData = {
        amount: consultation.price,
        customer: paymentData.customer,
        metadata: {
          consultationId,
          lawyerId: consultation.lawyerId,
          commission: commission.commission,
          lawyerEarnings: commission.lawyerEarnings,
          userId: paymentData.userId
        },
        items: [
          {
            name: `استشارة مع ${consultation.lawyer.name}`,
            amount_cents: Math.round(consultation.price * 100),
            description: `استشارة ${consultation.type} - ${consultation.specialty}`,
            quantity: 1
          }
        ]
      } as PaymentData
    } else {
      finalPaymentData = paymentData as PaymentData
    }

    // Process based on payment type
    let result

    switch (type) {
      case 'card':
        result = await processCardPayment(finalPaymentData)
        break
      
      case 'wallet':
        result = await processWalletPayment({
          ...finalPaymentData,
          walletNumber: paymentData.walletNumber
        })
        break
      
      case 'fawry':
        result = await processFawryPayment(finalPaymentData)
        break
      
      default:
        return NextResponse.json(
          { error: 'نوع الدفع غير مدعوم' },
          { status: 400 }
        )
    }

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'فشل في إنشاء الدفع' },
        { status: 400 }
      )
    }

    // Save transaction to database
    const transaction = await db.transaction.create({
      data: {
        id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        amount: finalPaymentData.amount,
        currency: 'EGP',
        status: 'pending',
        paymentMethod: type,
        paymobOrderId: result.order_id?.toString(),
        paymobTransactionId: result.transaction_id,
        metadata: JSON.stringify(finalPaymentData.metadata || {}),
        ...(consultationId && { consultationId })
      }
    })

    // Return payment response
    return NextResponse.json({
      success: true,
      transactionId: transaction.id,
      orderId: result.order_id,
      paymentUrl: result.iframe_url,
      message: result.message,
      amount: formatAmount(finalPaymentData.amount)
    })

  } catch (error) {
    console.error('[Payments API] Error creating payment:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء معالجة الدفع' },
      { status: 500 }
    )
  }
}

// GET /api/payments/transactions - Get user's transactions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const status = searchParams.get('status')

    if (!userId) {
      return NextResponse.json(
        { error: 'معرف المستخدم مطلوب' },
        { status: 400 }
      )
    }

    const whereClause: any = { userId }
    if (status) whereClause.status = status

    const transactions = await db.transaction.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      take: 50
    })

    return NextResponse.json({ transactions })

  } catch (error) {
    console.error('[Payments API] Error fetching transactions:', error)
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب المعاملات' },
      { status: 500 }
    )
  }
}
