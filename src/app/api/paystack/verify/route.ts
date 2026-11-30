import { NextRequest, NextResponse } from 'next/server'
import { extractPaystackReceipt, verifyPaystackTransaction } from '@/lib/paystack'
import { confirmPaymentAtomically, getPaymentByReference, initDb, updatePaymentStatus } from '@/lib/db'
import { sendStudentEmail, sendClientNotification } from '@/lib/email'
import { appendToSheet } from '@/lib/sheets'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const reference = (
      searchParams.get('ref') ||
      searchParams.get('reference') ||
      searchParams.get('trxref') ||
      ''
    ).trim()

    if (!reference) {
      return NextResponse.json({ error: 'Transaction reference is required' }, { status: 400 })
    }

    await initDb()

    const payment = await getPaymentByReference(reference)
    if (!payment) {
      return NextResponse.json({ error: 'Payment record not found' }, { status: 404 })
    }

    // Already confirmed — return immediately without re-querying Paystack or re-sending emails
    if (payment.status === 'success') {
      return NextResponse.json(payment)
    }

    const paystackData = await verifyPaystackTransaction(reference)

    if (paystackData.status === 'success') {
      const expectedSubunits = Math.round(Number(payment.amount) * 100)
      const currencyOk = (paystackData.currency || '').toUpperCase() === 'KES'
      const amountOk = Number(paystackData.amount) >= expectedSubunits

      if (!currencyOk || !amountOk) {
        console.error(
          `[paystack verify mismatch]: Ref=${reference} expected=${expectedSubunits} KES, got=${paystackData.amount} ${paystackData.currency}`
        )
        return NextResponse.json(
          { error: 'Payment amount or currency did not match expected tuition.' },
          { status: 400 }
        )
      }

      const receiptNumber = extractPaystackReceipt(paystackData, reference)
      const { transitioned, record } = await confirmPaymentAtomically(reference, receiptNumber)

      if (transitioned && record) {
        await Promise.allSettled([
          sendStudentEmail(record),
          sendClientNotification(record),
          appendToSheet(record),
        ])
      }

      return NextResponse.json(record ?? { ...payment, status: 'success', receipt_number: receiptNumber })
    }

    if (
      paystackData.status === 'failed' ||
      paystackData.status === 'abandoned' ||
      paystackData.status === 'reversed'
    ) {
      await updatePaymentStatus(reference, 'failed')
      return NextResponse.json({
        ...payment,
        status: 'failed',
        gateway_status: paystackData.status,
        gateway_response: paystackData.gateway_response,
      })
    }

    // Still ongoing / pending (e.g., M-Pesa STK push awaiting PIN)
    return NextResponse.json({
      ...payment,
      status: 'pending',
      gateway_status: paystackData.status,
      gateway_response: paystackData.gateway_response,
    })
  } catch (err: any) {
    console.error('[paystack verify error]:', err)
    return NextResponse.json({ error: err.message || 'Verification failure' }, { status: 500 })
  }
}
