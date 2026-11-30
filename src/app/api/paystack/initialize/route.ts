import { NextRequest, NextResponse } from 'next/server'
import { getSiteSetting, getSiteSettingNumber, initDb, insertPayment, updatePaymentStatus } from '@/lib/db'
import { initializePaystackTransaction } from '@/lib/paystack'
import { StudentForm } from '@/types'
import { randomUUID } from 'crypto'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Supports Kenyan mobile (07/01/+254/254) as well as international E.164 numbers (7–15 digits)
const PHONE_REGEX = /^(?:(?:\+?254|0)(?:7|1)\d{8}|\+[1-9]\d{6,14})$/

export async function POST(req: NextRequest) {
  let reference = ''
  try {
    const body: StudentForm & { phone: string } = await req.json()

    const name = body.name?.trim() || ''
    const email = body.email?.trim().toLowerCase() || ''
    const cleanPhone = (body.phone || '').replace(/[\s()-]+/g, '')
    const county = body.county?.trim() || ''
    const studyLevel = body.studyLevel?.trim() || ''
    const referral = body.referral?.trim() || ''

    if (!name || !email || !cleanPhone || !county || !studyLevel || !referral) {
      return NextResponse.json(
        { error: 'All fields are required to proceed with registration.' },
        { status: 400 }
      )
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    }

    if (!PHONE_REGEX.test(cleanPhone)) {
      return NextResponse.json(
        { error: 'Please provide a valid phone number (e.g. 0712345678 or +254712345678).' },
        { status: 400 }
      )
    }

    await initDb()

    reference = `MED-${Date.now()}-${randomUUID().slice(0, 6).toUpperCase()}`
    const amount = await getSiteSettingNumber('course_price', Number(process.env.COURSE_PRICE || 8000))
    const course = await getSiteSetting(
      'course_name',
      process.env.COURSE_NAME || 'Medical Virtual Assistant Programme'
    )

    // Persist pending record in Neon PostgreSQL BEFORE redirecting the student to Paystack
    await insertPayment({
      reference,
      name,
      email,
      phone: cleanPhone,
      county,
      study_level: studyLevel,
      referral,
      course,
      amount,
      status: 'pending',
    })

    // Determine host origin for Paystack post-payment return redirect
    const origin =
      req.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') || 'https://medassistacademy.com'
    const callbackUrl = `${origin}/success?ref=${encodeURIComponent(reference)}`

    const paystackData = await initializePaystackTransaction({
      email,
      amountKes: amount,
      reference,
      callbackUrl,
      metadata: {
        student_name: name,
        phone: cleanPhone,
        county,
        study_level: studyLevel,
        referral,
        course_name: course,
        custom_fields: [
          { display_name: 'Student Name', variable_name: 'student_name', value: name },
          { display_name: 'Phone Number', variable_name: 'phone', value: cleanPhone },
          { display_name: 'County / Region', variable_name: 'county', value: county },
          { display_name: 'Study Level', variable_name: 'study_level', value: studyLevel },
          { display_name: 'Course', variable_name: 'course_name', value: course },
        ],
      },
    })

    return NextResponse.json({
      authorization_url: paystackData.authorization_url,
      access_code: paystackData.access_code,
      reference: paystackData.reference,
    })
  } catch (err: any) {
    if (reference) {
      await updatePaymentStatus(reference, 'failed').catch(() => {})
    }
    console.error('[paystack initialize error]:', err)
    return NextResponse.json(
      { error: err.message || 'Unable to initialize payment transaction.' },
      { status: 500 }
    )
  }
}
