import { NextRequest, NextResponse } from 'next/server'
import { processPaymentCallback } from '@/lib/payments/paymob'
import { db } from '@/lib/db'

// POST /api/payments/callback - Paymob callback handler
export async function POST(request: NextRequest) {
  try {
    const callback = await request.json()
    
    console.log('[Paymob Callback] Received:', JSON.stringify(callback, null, 2))
    
    // Verify and process callback
    const result = processPaymentCallback(callback as any)
    
    if (!result.isValid) {
      console.error('[Paymob Callback] Invalid HMAC signature')
      return NextResponse.json(
        { success: false, error: 'توقيع غير صالح' },
        { status: 400 }
      )
    }

    // Find transaction by Paymob order ID
    const transaction = await db.transaction.findFirst({
      where: {
        paymobOrderId: result.orderId.toString()
      },
      include: {
        consultation: true,
        user: true
      }
    })

    if (!transaction) {
      console.error('[Paymob Callback] Transaction not found for order:', result.orderId)
      return NextResponse.json({ success: false }, { status: 404 })
    }

    // Update transaction status
    const newStatus = result.isSuccessful ? 'completed' : 'failed'
    
    await db.transaction.update({
      where: { id: transaction.id },
      data: {
        status: newStatus,
        paymobTransactionId: result.transactionId.toString(),
        completedAt: result.isSuccessful ? new Date() : null,
        updatedAt: new Date()
      }
    })

    // If payment successful, update related records
    if (result.isSuccessful) {
      // Update consultation status if this is a consultation payment
      if (transaction.consultationId) {
        await db.consultation.update({
          where: { id: transaction.consultationId },
          data: {
            status: 'paid',
            paidAt: new Date(),
            transactionId: transaction.id
          }
        })

        // Create platform commission record
        const metadata = JSON.parse(transaction.metadata || '{}')
        const commission = metadata.commission || 0
        
        await db.platformCommission.create({
          data: {
            transactionId: transaction.id,
            consultationId: transaction.consultationId,
            lawyerId: metadata.lawyerId,
            totalAmount: transaction.amount,
            commissionAmount: commission,
            fixedFee: 5,
            percentageFee: commission - 5,
            status: 'pending_payout'
          }
        })

        // Create lawyer payout record
        await db.lawyerPayout.create({
          data: {
            lawyerId: metadata.lawyerId,
            transactionId: transaction.id,
            amount: metadata.lawyerEarnings || (transaction.amount - commission),
            status: 'pending',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
          }
        })
      }

      console.log(`[Paymob Callback] Payment successful for order ${result.orderId}`)
      
      // Here you could trigger:
      // - Email notification to user
      // - SMS notification
      // - WebSocket notification to lawyer
      // - Webhook to external services
      
    } else {
      console.warn(`[Paymob Callback] Payment failed for order ${result.orderId}`)
    }

    // Return success to Paymob (important!)
    return NextResponse.json({ 
      success: result.isSuccessful,
      orderId: result.orderId,
      transactionId: result.transactionId,
      amount: result.amount,
      status: newStatus
    })

  } catch (error) {
    console.error('[Paymob Callback] Error processing callback:', error)
    return NextResponse.json(
      { success: false, error: 'خطأ في معالجة رد الدفع' },
      { status: 500 }
    )
  }
}

// GET /api/payments/callback - For testing/verification
export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Paymob callback endpoint is active',
    method: 'POST required for callbacks'
  })
}
