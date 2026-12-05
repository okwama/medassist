import { NextRequest, NextResponse } from 'next/server'
import { getPaymentByReference, initDb } from '@/lib/db'
import { sendStudentEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const { reference } = await req.json()
    if (!reference || typeof reference !== 'string') {
      return NextResponse.json({ error: 'Payment reference is required.' }, { status: 400 })
    }

    await initDb()
    const record = await getPaymentByReference(reference.trim())

    if (!record) {
      return NextResponse.json({ error: 'Payment record not found.' }, { status: 404 })
    }

    if (record.status !== 'success') {
      return NextResponse.json(
        { error: 'Receipt emails can only be sent for confirmed payments.' },
        { status: 400 }
      )
    }

    await sendStudentEmail(record, { strict: true })

    return NextResponse.json({
      success: true,
      message: `Official fee receipt sent to ${record.email}`,
    })
  } catch (err: any) {
    console.error('[admin resend receipt email error]:', err)
    return NextResponse.json(
      { error: err.message || 'Failed to send receipt email via Resend.' },
      { status: 500 }
    )
  }
}
