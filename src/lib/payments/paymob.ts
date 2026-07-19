import axios from 'axios'
import crypto from 'crypto-js'

// ==================== PAYMOB CONFIGURATION ====================
const PAYMOB_CONFIG = {
  // Paymob API URLs
  API_URL: 'https://accept.paymobsolutions.com/api',
  IFRAME_URL: 'https://accept.paymobsolutions.com/api/acceptance/iframes',
  
  // Authentication (Get from Paymob Dashboard)
  API_KEY: process.env.PAYMOB_API_KEY || '',
  INTEGRATION_ID_CARD: process.env.PAYMOB_INTEGRATION_ID_CARD || '',      // Credit/Debit Card
  INTEGRATION_ID_WALLET: process.env.PAYMOB_INTEGRATION_ID_WALLET || '',   // Vodafone Cash / Wallet
  INTEGRATION_ID_FAWRY: process.env.PAYMOB_INTEGRATION_ID_FAWRY || '',     // Fawry
  
  // Merchant Details
  MERCHANT_ID: process.env.PAYMOB_MERCHANT_ID || '',
  HMAC_SECRET: process.env.PAYMOB_HMAC_SECRET || '',
  
  // iframe ID for card payments
  IFRAME_ID: process.env.PAYMOB_IFRAME_ID || '',
  
  // Callback URLs
  CALLBACK_URL: process.env.PAYMOB_CALLBACK_URL || '/api/payments/callback',
  RETURN_URL: process.env.PAYMOB_RETURN_URL || '/payments/success'
}

// ==================== TYPES ====================
export interface PaymentItem {
  name: string
  amount_cents: number
  description?: string
  quantity?: number
}

export interface PaymentData {
  amount: number // in EGP
  currency?: string
  items?: PaymentItem[]
  metadata?: Record<string, any>
  customer: {
    first_name: string
    last_name: string
    email: string
    phone: string
    [key: string]: any
  }
  billing_data?: {
    apartment?: string
    floor?: string
    street?: string
    building?: string
    postal_code?: string
    city?: string
    state?: string
    country?: string
  }
  type?: 'card' | 'wallet' | 'fawry'
  walletNumber?: string // For Vodafone Cash
}

export interface PaymentResponse {
  success: boolean
  transaction_id?: string
  order_id?: number
  payment_url?: string
  iframe_url?: string
  error?: string
  message?: string
}

export interface PaymentCallback {
  obj: {
    id: number
    order: {
      id: number
      created_at: string
      money: {
        currency: string
        amount: string
        amount_cents: string
      }
      is_shipping_address_same: boolean
      is_returned: boolean
      is_cancelled: boolean
      is_returned_partial: boolean
      is_expired: boolean
      is_paid: boolean
      is_still_processing: boolean
      is_voided: boolean
      is_refunded: boolean
      data_created: string
      merchant_order_id: string
      shipping_data: any
      gateway_response: any
      owner: number
      paid_amount_cents: number
    }
    pending: boolean
    source_data: {
      type: string
        pan: string
        sub_type: string
    }
    api_source?: string
    success: boolean
    is_auth: boolean
    is_capture: boolean
    is_standalone_payment: boolean
    is_voided: boolean
    is_refunded: boolean
    data_message: string
    acq_response_code: string
    txn_response_code: string
    hmac: string
    processed_on: string
    created_at: string
  }
  type: string
}

// ==================== AUTHENTICATION ====================
let authToken: string | null = null
let tokenExpiry: Date | null = null

/**
 * Authenticate with Paymob API and get auth token
 */
async function authenticate(): Promise<string> {
  // Return cached token if still valid
  if (authToken && tokenExpiry && new Date() < tokenExpiry) {
    return authToken
  }

  try {
    const response = await axios.post(`${PAYMOB_CONFIG.API_URL}/auth/tokens`, {
      api_key: PAYMOB_CONFIG.API_KEY
    })

    authToken = response.data.token
    // Token expires in ~1 hour, refresh after 55 minutes
    tokenExpiry = new Date(Date.now() + 55 * 60 * 1000)
    
    console.log('[Paymob] Authentication successful')
    return authToken
  } catch (error) {
    console.error('[Paymob] Authentication failed:', error)
    throw new Error('فشل في المصادقة مع بوابة الدفع')
  }
}

// ==================== ORDER MANAGEMENT ====================
/**
 * Create a new order on Paymob
 */
async function createOrder(
  token: string,
  amountCents: number,
  items: PaymentItem[] = [],
  merchantOrderId?: string
): Promise<number> {
  try {
    const response = await axios.post(`${PAYMOB_CONFIG.API_URL}/ecommerce/orders`, {
      auth_token: token,
      delivery_needed: false,
      amount_cents: amountCents,
      currency: 'EGP',
      merchant_order_id: merchantOrderId || `zameel_${Date.now()}`,
      items: items.map(item => ({
        name: item.name,
        amount_cents: item.amount_cents,
        description: item.description || item.name,
        quantity: item.quantity || 1
      }))
    })

    console.log(`[Paymob] Order created: ${response.data.id}`)
    return response.data.id
  } catch (error) {
    console.error('[Paymob] Order creation failed:', error)
    throw new Error('فشل في إنشاء طلب الدفع')
  }
}

// ==================== PAYMENT KEY GENERATION ====================
/**
 * Generate payment key for different payment methods
 */
async function generatePaymentKey(
  token: string,
  orderId: number,
  amountCents: number,
  paymentData: PaymentData
): Promise<string> {
  try {
    const data: any = {
      auth_token: token,
      amount_cents: amountCents,
      expiration: 3600, // 1 hour
      order_id: orderId,
      billing_data: paymentData.billing_data || {
        first_name: paymentData.customer.first_name,
        last_name: paymentData.customer.last_name,
        email: paymentData.customer.email,
        phone_number: paymentData.customer.phone,
        city: 'Cairo',
        country: 'EG',
        street: 'N/A',
        building: 'N/A',
        floor: 'N/A',
        apartment: 'N/A'
      },
      currency: paymentData.currency || 'EGP',
      integration_id: getIntegrationId(paymentData.type),
      lock_order_when_paid: true
    }

    // Add metadata if provided
    if (paymentData.metadata) {
      data.data = paymentData.metadata
    }

    const response = await axios.post(
      `${PAYMOB_CONFIG.API_URL}/acceptance/payment_keys`,
      data
    )

    console.log(`[Paymob] Payment key generated`)
    return response.data.token
  } catch (error) {
    console.error('[Paymob] Payment key generation failed:', error)
    throw new Error('فشل في إنشاء مفتاح الدفع')
  }
}

function getIntegrationId(type?: string): number {
  switch (type) {
    case 'wallet':
      return parseInt(PAYMOB_CONFIG.INTEGRATION_ID_WALLET) || 2970509
    case 'fawry':
      return parseInt(PAYMOB_CONFIG.INTEGRATION_ID_FAWRY) || 2970510
    default: // card
      return parseInt(PAYMOB_CONFIG.INTEGRATION_ID_CARD) || 3970508
  }
}

// ==================== MAIN PAYMENT FUNCTIONS ====================
/**
 * Process a credit/debit card payment
 * Returns iframe URL for the user to complete payment
 */
export async function processCardPayment(paymentData: PaymentData): Promise<PaymentResponse> {
  try {
    // Step 1: Authenticate
    const token = await authenticate()
    
    // Convert amount to cents
    const amountCents = Math.round(paymentData.amount * 100)
    
    // Step 2: Create order
    const orderId = await createOrder(token, amountCents, paymentData.items, paymentData.metadata?.orderId)
    
    // Step 3: Generate payment key
    const paymentKey = await generatePaymentKey(token, orderId, amountCents, {
      ...paymentData,
      type: 'card'
    })
    
    // Step 4: Generate iframe URL
    const iframeUrl = `${PAYMOB_CONFIG.IFRAME_URL}/${PAYMOB_CONFIG.IFRAME_ID}?payment_token=${paymentKey}`
    
    console.log(`[Paymob] Card payment initiated for order ${orderId}`)
    
    return {
      success: true,
      transaction_id: undefined, // Will be available after callback
      order_id: orderId,
      iframe_url: iframeUrl,
      message: 'تم إنشاء رابط الدفع بنجاح'
    }
  } catch (error) {
    console.error('[Paymob] Card payment failed:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'فشل في معالجة الدفع بالبطاقة'
    }
  }
}

/**
 * Process Vodafone Cash / Mobile Wallet payment
 */
export async function processWalletPayment(
  paymentData: PaymentData & { walletNumber: string }
): Promise<PaymentResponse> {
  try {
    // Validate wallet number (Egyptian phone format)
    if (!validatePhoneNumber(paymentData.walletNumber)) {
      return {
        success: false,
        error: 'رقم الهاتف غير صالح'
      }
    }

    // Step 1: Authenticate
    const token = await authenticate()
    
    // Convert amount to cents
    const amountCents = Math.round(paymentData.amount * 100)
    
    // Step 2: Create order
    const orderId = await createOrder(token, amountCents, paymentData.items, paymentData.metadata?.orderId)
    
    // Step 3: Generate payment key
    const paymentKey = await generatePaymentKey(token, orderId, amountCents, {
      ...paymentData,
      type: 'wallet'
    })
    
    // Step 4: Process wallet payment via API
    const response = await axios.post(`${PAYMOB_CONFIG.API_URL}/acceptance/payments/pay`, {
      source: {
        identifier: paymentData.walletNumber.replace(/^0/, '+20'),
        subtype: 'WALLET'
      },
      payment_token: paymentKey
    })
    
    console.log(`[Paymob] Wallet payment initiated: ${response.data.id}`)
    
    return {
      success: true,
      transaction_id: response.data.id?.toString(),
      order_id: orderId,
      message: 'تم إرسال طلب الدفع بالمحفظة - يرجى الموافقة على هاتفك'
    }
  } catch (error) {
    console.error('[Paymob] Wallet payment failed:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'فشل في معالجة دفع المحفظة'
    }
  }
}

/**
 * Process Fawry payment
 * Returns reference number for the user to pay at Fawry outlet
 */
export async function processFawryPayment(paymentData: PaymentData): Promise<PaymentResponse> {
  try {
    // Step 1: Authenticate
    const token = await authenticate()
    
    // Convert amount to cents
    const amountCents = Math.round(paymentData.amount * 100)
    
    // Step 2: Create order
    const orderId = await createOrder(token, amountCents, paymentData.items, paymentData.metadata?.orderId)
    
    // Step 3: Generate payment key
    const paymentKey = await generatePaymentKey(token, orderId, amountCents, {
      ...paymentData,
      type: 'fawry'
    })
    
    // Step 4: Get Fawry reference number
    const response = await axios.post(`${PAYMOB_CONFIG.API_URL}/acceptance/payments/pay`, {
      source: {
        identifier: paymentData.customer.phone,
        subtype: 'FAWRY'
      },
      payment_token: paymentKey
    })
    
    console.log(`[Paymob] Fawry payment initiated: ${response.data.id}`)
    
    return {
      success: true,
      transaction_id: response.data.id?.toString(),
      order_id: orderId,
      message: `رقم فوري المرجعي: ${response.data.fawry_reference_number || 'سيصلك قريباً'}`
    }
  } catch (error) {
    console.error('[Paymob] Fawry payment failed:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'فشل في معالمة دفع فوري'
    }
  }
}

// ==================== CALLBACK VERIFICATION ====================
/**
 * Verify Paymob callback HMAC signature
 */
export function verifyCallbackHmac(callback: PaymentCallback): boolean {
  try {
    const obj = callback.obj
    
    // Concatenate values in correct order for HMAC calculation
    const concatenatedString = [
      obj.order.amount_cents,
      obj.order.created_at,
      obj.order.currency,
      obj.order.error_occured,
      obj.order.has_parent_transaction,
      obj.order.id,
      obj.order.integration_id,
      obj.order.is_3d_secure,
      obj.order.is_auth,
      obj.order.is_capture,
      obj.order.is_refunded,
      obj.order.is_standalone_payment,
      obj.order.is_voided,
      obj.order.owner,
      obj.order.paid_amount_cents,
      obj.order.source_data.pan,
      obj.order.source_data.sub_type,
      obj.order.source_data.type,
      obj.success
    ].join('')

    // Calculate expected HMAC
    const expectedHmac = crypto.HmacSHA256(concatenatedString, PAYMOB_CONFIG.HMAC_SECRET).toString()

    // Compare with received HMAC
    return expectedHmac === obj.hmac
  } catch (error) {
    console.error('[Paymob] HMAC verification failed:', error)
    return false
  }
}

/**
 * Process payment callback from Paymob
 */
export function processPaymentCallback(callback: PaymentCallback): {
  isValid: boolean
  isSuccessful: boolean
  orderId: number
  transactionId: number
  amount: number
} {
  const obj = callback.obj
  
  return {
    isValid: verifyCallbackHmac(callback),
    isSuccessful: obj.success && obj.order.is_paid,
    orderId: obj.order.id,
    transactionId: obj.id,
    amount: parseFloat(obj.order.amount_cents) / 100
  }
}

// ==================== TRANSACTION QUERIES ====================
/**
 * Get transaction status by transaction ID
 */
export async function getTransactionStatus(transactionId: string) {
  try {
    const token = await authenticate()
    
    const response = await axios.get(
      `${PAYMOB_CONFIG.API_URL}/acceptance/transactions/${transactionId}`,
      {
        params: { auth_token: token }
      }
    )
    
    return {
      success: true,
      data: response.data
    }
  } catch (error) {
    console.error('[Paymob] Transaction query failed:', error)
    return {
      success: false,
      error: 'فشل في الاستعلام عن المعاملة'
    }
  }
}

/**
 * Refund a transaction
 */
export async function refundTransaction(
  transactionId: string,
  amount?: number,
  reason?: string
) {
  try {
    const token = await authenticate()
    
    const response = await axios.post(`${PAYMOB_CONFIG.API_URL}/acceptance/refund`, {
      auth_token: token,
      transaction_id: parseInt(transactionId),
      amount_cents: amount ? Math.round(amount * 100) : undefined,
      reason: reason || 'استرداد تلقائي'
    })
    
    console.log(`[Paymob] Refund initiated for transaction ${transactionId}`)
    
    return {
      success: true,
      refundId: response.data.id,
      message: 'تم بدء عملية الاسترداد'
    }
  } catch (error) {
    console.error('[Paymob] Refund failed:', error)
    return {
      success: false,
      error: 'فشل في عملية الاسترداد'
    }
  }
}

// ==================== UTILITY FUNCTIONS ====================
/**
 * Validate Egyptian phone number
 */
function validatePhoneNumber(phone: string): boolean {
  // Egyptian phone formats: 01XXXXXXXXX or +201XXXXXXXXX
  const egyptianPhoneRegex = /^(\+20|0)?1[0-25][0-9]{8}$/
  return egyptianPhoneRegex.test(phone.replace(/\s/g, ''))
}

/**
 * Format amount for display
 */
export function formatAmount(amount: number, currency: string = 'EGP'): string {
  return new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2
  }).format(amount)
}

/**
 * Calculate platform commission
 */
export function calculateCommission(amount: number): {
  commission: number
  lawyerEarnings: number
  fixedFee: number
  percentageFee: number
} {
  const FIXED_FEE = 5 // EGP
  const PERCENTAGE = 0.15 // 15%
  
  const percentageFee = amount * PERCENTAGE
  const commission = percentageFee + FIXED_FEE
  const lawyerEarnings = amount - commission
  
  return {
    commission: Math.round(commission * 100) / 100,
    lawyerEarnings: Math.round(lawyerEarnings * 100) / 100,
    fixedFee: FIXED_FEE,
    percentageFee: Math.round(percentageFee * 100) / 100
  }
}

// Export configuration for testing
export { PAYMOB_CONFIG }
