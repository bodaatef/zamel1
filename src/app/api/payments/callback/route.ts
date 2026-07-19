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

    // Find transaction by Paymob order ID (stored in metadata)
    const transactions = await db.transaction.findMany({
      where: {
        OR: [
          { metadata: { contains: result.orderId.toString() } },
          { externalRef: result.orderId.toString() }
        ]
      },
      include: {
        consultation: true,
        user: true
      }
    })

    const transaction = transactions[0]

    if (!transaction) {
      console.error('[Paymob Callback] Transaction not found for order:', result.orderId)
      return NextResponse.json({ success: false }, { status: 404 })
    }

    // Parse existing metadata
    let meta: Record<string, any> = {}
    try {
      meta = transaction.metadata ? JSON.parse(transaction.metadata as string) : {}
    } catch (e) {
      meta = {}
    }

    // Update transaction status
    const newStatus = result.isSuccessful ? 'PAID' : 'FAILED'
    
    await db.transaction.update({
      where: { id: transaction.id },
      data: {
        status: newStatus,
        paidAt: result.isSuccessful ? new Date() : null,
        externalRef: result.transactionId.toString(),
        metadata: JSON.stringify({
          ...meta,
          paymobOrderId: result.orderId.toString(),
          paymobTransactionId: result.transactionId.toString()
        }),
        updatedAt: new Date()
      }
    })

    // If payment successful, update related records
    if (result.isSuccessful && transaction.consultationId) {
      // Update consultation status
      await db.consultation.update({
        where: { id: transaction.consultationId },
        data: {
          status: 'COMPLETED',
          paidAt: new Date()
        }
      })

      // Create platform commission record
      const commission = (meta.commission || meta.commissionAmount || 0)
      
      await db.platformCommission.create({
        data: {
          name: `Commission for order ${result.orderId}`,
          description: `Platform fee for consultation payment`,
          defaultPercentage: 15,
          consultationFee: 5,
          isActive: true
        }
      })

      // Create lawyer payout record
      if (meta.lawyerId) {
        const lawyerEarnings = (meta.lawyerEarnings || 0) || (transaction.amount * 0.85)
        
        await db.lawyerPayout.create({
          data: {
            lawyerId: meta.lawyerId,
            transactionIds: JSON.stringify([transaction.id]),
            totalAmount: transaction.amount,
            platformFees: commission || (transaction.amount * 0.15),
            netAmount: lawyerEarnings,
            status: 'PENDING',
            requestedAt: new Date()
          }
        })
      }

      console.log(`[Paymob Callback] Payment successful for order ${result.orderId}`)
      
    } else if (!result.isSuccessful) {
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
