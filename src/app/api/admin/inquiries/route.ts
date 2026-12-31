import { NextRequest, NextResponse } from 'next/server'
import {
  getContactOutboxEntries,
  getContactOutboxEntry,
  initDb,
  markContactInquiryFailed,
  markContactInquirySent,
} from '@/lib/db'
import { sendContactInquiryEmail } from '@/lib/email'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await initDb()
    const inquiries = await getContactOutboxEntries()
    return NextResponse.json({ inquiries }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err: any) {
    console.error('[admin inquiries GET error]:', err)
    return NextResponse.json({ error: 'Failed to load contact inquiries.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { id } = await req.json()
    if (!id) {
      return NextResponse.json({ error: 'Inquiry ID is required.' }, { status: 400 })
    }

    await initDb()
    const entry = await getContactOutboxEntry(Number(id))
    if (!entry) {
      return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 })
    }

    try {
      await sendContactInquiryEmail({
        name: entry.name,
        email: entry.email,
        message: entry.message,
      })
      await markContactInquirySent(entry.id)
      return NextResponse.json({ success: true, message: 'Inquiry email resent successfully.' })
    } catch (mailErr: any) {
      await markContactInquiryFailed(entry.id, mailErr.message || 'Resend error')
      return NextResponse.json(
        { error: mailErr.message || 'Failed to resend inquiry email.' },
        { status: 500 }
      )
    }
  } catch (err: any) {
    console.error('[admin inquiries POST error]:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
