import { NextRequest, NextResponse } from 'next/server'
import { extractPaystackReceipt, verifyPaystackSignature } from '@/lib/paystack'
import {
  confirmPaymentAtomically,
  getPaymentByReference,
  getSiteSetting,
  initDb,
  insertPayment,
  updatePaymentStatus,
} from '@/lib/db'
import { sendStudentEmail, sendClientNotification } from '@/lib/email'
import { appendToSheet } from '@/lib/sheets'

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text()
    const signature = req.headers.get('x-paystack-signature')

    if (!verifyPaystackSignature(rawBody, signature)) {
      console.warn('[paystack webhook]: Invalid signature rejected.')
      return NextResponse.json({ error: 'Invalid HMAC signature' }, { status: 401 })
    }

    const payload = JSON.parse(rawBody)
    const event: string = payload.event
    const data = payload.data
    const reference: string | undefined = data?.reference

    console.log(`[paystack webhook received]: Event: ${event}, Ref: ${reference}`)

    if (!reference) {
      return NextResponse.json({ status: 'ignored' }, { status: 200 })
    }

    await initDb()

    if (event === 'charge.success') {
      if ((data.currency || '').toUpperCase() !== 'KES') {
        console.error(`[paystack webhook]: Unexpected currency ${data.currency} for ref ${reference}`)
        return NextResponse.json({ error: 'Currency mismatch' }, { status: 400 })
      }

      let existing = await getPaymentByReference(reference)

      // Recovery path if a payment succeeded on Paystack but its initial row was missing
      if (!existing) {
        const meta = data.metadata || {}
        const fallbackCourse = await getSiteSetting(
          'course_name',
          process.env.COURSE_NAME || 'Medical Virtual Assistant Programme'
        )
        await insertPayment({
          reference,
          name: meta.student_name || data.customer?.first_name || 'Student',
          email: data.customer?.email || 'unknown@medassistacademy.com',
          phone: String(meta.phone || data.authorization?.mobile_money_number || 'N/A').slice(0, 20),
          county: meta.county || 'N/A',
          study_level: meta.study_level || 'Working Professional',
          referral: meta.referral || 'Direct',
          course: meta.course_name || fallbackCourse,
          amount: Math.round(Number(data.amount || 0) / 100),
          status: 'pending',
        })
        existing = await getPaymentByReference(reference)
      } else {
        const expectedSubunits = Math.round(Number(existing.amount) * 100)
        if (Number(data.amount) < expectedSubunits) {
          console.error(
            `[paystack webhook]: Amount mismatch for ${reference}: expected ${expectedSubunits}, got ${data.amount}`
          )
          return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 })
        }
      }

      const receiptNumber = extractPaystackReceipt(data, reference)
      const { transitioned, record } = await confirmPaymentAtomically(reference, receiptNumber)

      if (transitioned && record) {
        await Promise.allSettled([
          sendStudentEmail(record),
          sendClientNotification(record),
          appendToSheet(record),
        ])
      }
    } else if (event === 'charge.failed') {
      await updatePaymentStatus(reference, 'failed')
    }

    return NextResponse.json({ status: 'success' }, { status: 200 })
  } catch (err: any) {
    console.error('[paystack webhook error]:', err)
    return NextResponse.json(
      { error: 'Webhook processing failure', details: err.message },
      { status: 500 }
    )
  }
}
