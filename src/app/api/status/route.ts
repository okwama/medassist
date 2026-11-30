import { NextRequest, NextResponse } from 'next/server'
import { getPaymentByReference, initDb } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const reference = (
      req.nextUrl.searchParams.get('ref') ||
      req.nextUrl.searchParams.get('reference') ||
      ''
    ).trim()

    if (!reference) {
      return NextResponse.json({ error: 'Missing reference parameter' }, { status: 400 })
    }

    await initDb()
    const record = await getPaymentByReference(reference)

    if (!record) {
      return NextResponse.json({ error: 'Payment record not found' }, { status: 404 })
    }

    return NextResponse.json({
      reference: record.reference,
      status: record.status,
      name: record.name,
      email: record.email,
      course: record.course,
      amount: record.amount,
      receipt_number: record.receipt_number,
    })
  } catch (err: any) {
    console.error('[status check error]:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
