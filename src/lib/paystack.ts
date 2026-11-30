import { createHmac, timingSafeEqual } from 'crypto'

export interface PaystackCustomField {
  display_name: string
  variable_name: string
  value: string
}

export interface PaystackInitParams {
  email: string
  amountKes: number
  reference: string
  callbackUrl: string
  metadata?: Record<string, any>
}

export interface PaystackInitResponse {
  authorization_url: string
  access_code: string
  reference: string
}

export type PaystackTransactionStatus =
  | 'success'
  | 'failed'
  | 'abandoned'
  | 'ongoing'
  | 'pending'
  | 'processing'
  | 'queued'
  | 'reversed'

export interface PaystackTransactionData {
  id: number
  status: PaystackTransactionStatus
  reference: string
  receipt_number?: string | null
  amount: number
  currency: string
  channel?: string
  gateway_response?: string
  paid_at?: string | null
  customer: {
    email: string
  }
  authorization?: {
    authorization_code?: string
    channel?: string
    bank?: string
    last4?: string
    mobile_money_number?: string
  }
  metadata?: Record<string, any>
}

export interface PaystackVerifyResponse {
  status: boolean
  message: string
  data: PaystackTransactionData
}

function getSecretKey(): string {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim()
  if (!secretKey) {
    throw new Error('PAYSTACK_SECRET_KEY is not configured in environment variables.')
  }
  return secretKey
}

/**
 * Extracts the best human-readable receipt identifier from a Paystack transaction payload
 * (prefers M-Pesa/gateway receipt_number, then authorization_code, then transaction ID).
 */
export function extractPaystackReceipt(data: Partial<PaystackTransactionData>, fallbackRef: string): string {
  if (data.receipt_number && String(data.receipt_number).trim()) {
    return String(data.receipt_number).trim()
  }
  if (data.authorization?.authorization_code) {
    return data.authorization.authorization_code
  }
  if (data.id) {
    return String(data.id)
  }
  return fallbackRef
}

/**
 * Initializes a Paystack transaction supporting both M-Pesa (mobile_money) and Card payments in KES.
 */
export async function initializePaystackTransaction(
  params: PaystackInitParams
): Promise<PaystackInitResponse> {
  const secretKey = getSecretKey()

  // Paystack KES amounts must be submitted in the lowest currency unit (cents / 100 subunits)
  const amountSubunits = Math.round(params.amountKes * 100)
  if (!Number.isFinite(amountSubunits) || amountSubunits <= 0) {
    throw new Error('Invalid course payment amount configured.')
  }

  const res = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: params.email.trim(),
      amount: amountSubunits,
      currency: 'KES',
      reference: params.reference,
      callback_url: params.callbackUrl,
      channels: ['mobile_money', 'card'],
      metadata: params.metadata || {},
    }),
  })

  const data = await res.json()
  if (!res.ok || !data.status) {
    throw new Error(data?.message || 'Failed to initialize Paystack payment transaction.')
  }

  return data.data as PaystackInitResponse
}

/**
 * Verifies a transaction reference directly against Paystack REST API.
 */
export async function verifyPaystackTransaction(
  reference: string
): Promise<PaystackTransactionData> {
  const secretKey = getSecretKey()

  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
    cache: 'no-store',
  })

  const data: PaystackVerifyResponse = await res.json()
  if (!res.ok || !data.status) {
    throw new Error(data?.message || 'Failed to verify transaction with Paystack.')
  }

  return data.data
}

/**
 * Validates the HMAC-SHA512 webhook signature sent by Paystack in x-paystack-signature.
 */
export function verifyPaystackSignature(rawBody: string, signature: string | null): boolean {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim()
  if (!secretKey || !signature) return false

  const computedHash = createHmac('sha512', secretKey).update(rawBody).digest('hex')
  const bufA = Buffer.from(computedHash)
  const bufB = Buffer.from(signature.trim())

  if (bufA.length !== bufB.length) {
    timingSafeEqual(bufA, bufA)
    return false
  }

  return timingSafeEqual(bufA, bufB)
}
