import { Resend } from 'resend'
import { getSiteSetting, initDb } from '@/lib/db'
import { PaymentRecord } from '@/types'

function getResendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY?.trim()
  if (!key || key === 're_your_resend_api_key_here' || !key.startsWith('re_')) {
    return null
  }
  return new Resend(key)
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function getEmailContext() {
  await initDb()
  return {
    waLink: await getSiteSetting('whatsapp_group_link', process.env.WHATSAPP_GROUP_LINK || ''),
    courseName: await getSiteSetting(
      'course_name',
      process.env.COURSE_NAME || 'Medical Virtual Assistant Programme'
    ),
    startDate: await getSiteSetting(
      'course_start_date',
      process.env.COURSE_START_DATE || '15 August 2026'
    ),
  }
}

export async function sendStudentEmail(record: PaymentRecord) {
  const resend = getResendClient()
  if (!resend) {
    console.warn('[email]: RESEND_API_KEY is not configured; skipping student confirmation email.')
    return
  }

  const { waLink, courseName, startDate } = await getEmailContext()
  const hasLiveWaLink = Boolean(waLink) && !waLink.includes('chat.whatsapp.com/mock')

  const waSectionHtml = hasLiveWaLink
    ? `
        <div style="margin:32px 0;">
          <a href="${escapeHtml(waLink)}"
             style="display:inline-block;background:#009698;color:#fff;padding:14px 26px;
                    border-radius:4px;text-decoration:none;font-weight:600;font-size:15px;">
            Join Official Cohort WhatsApp Group
          </a>
        </div>
      `
    : `
        <p style="margin:24px 0;color:#475569;font-size:14px;">
          Our admissions team will share your official Cohort WhatsApp group invite shortly prior to orientation.
        </p>
      `

  await resend.emails.send({
    from: process.env.EMAIL_FROM || 'MedAssist Academy <onboarding@resend.dev>',
    to: record.email,
    subject: `Enrollment Confirmed: ${courseName}`,
    html: `
      <div style="font-family:Manrope,-apple-system,Segoe UI,sans-serif;max-width:600px;margin:0 auto;padding:32px;color:#0B213F;border:1px solid #ebf2f5;">
        <h2 style="color:#009698;margin-top:0;">Payment Confirmed</h2>
        <p>Hi ${escapeHtml(record.name)},</p>
        <p>Your tuition payment of <strong>KES ${Number(record.amount).toLocaleString()}</strong>
           for <strong>${escapeHtml(courseName)}</strong> has been verified.</p>
        <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:14px;">
          <tr><td style="padding:10px 0;color:#64748b;">Programme</td>
              <td style="padding:10px 0;font-weight:600;text-align:right;">${escapeHtml(courseName)}</td></tr>
          <tr style="border-top:1px solid #ebf2f5;border-bottom:1px solid #ebf2f5;">
              <td style="padding:10px 0;color:#64748b;">Cohort Start Date</td>
              <td style="padding:10px 0;font-weight:600;text-align:right;">${escapeHtml(startDate)}</td></tr>
          <tr><td style="padding:10px 0;color:#64748b;">Receipt / Reference</td>
              <td style="padding:10px 0;font-weight:600;font-family:monospace;text-align:right;">${escapeHtml(record.receipt_number || record.reference)}</td></tr>
        </table>
        ${waSectionHtml}
        <p style="margin-top:32px;color:#64748b;font-size:13px;">
          Questions? Reply to this email or contact admissions at medassistacademy@gmail.com.
        </p>
      </div>
    `,
  })
}

export async function sendClientNotification(record: PaymentRecord) {
  const resend = getResendClient()
  if (!resend) {
    console.warn('[email]: RESEND_API_KEY is not configured; skipping admin notification email.')
    return
  }

  const { courseName } = await getEmailContext()
  await resend.emails.send({
    from: process.env.EMAIL_FROM || 'MedAssist Academy <onboarding@resend.dev>',
    to: process.env.CLIENT_NOTIFY_EMAIL || 'medassistacademy@gmail.com',
    subject: `New Enrollment — ${record.name} · KES ${Number(record.amount).toLocaleString()}`,
    html: `
      <div style="font-family:Manrope,-apple-system,Segoe UI,sans-serif;max-width:600px;margin:0 auto;padding:32px;color:#0B213F;border:1px solid #ebf2f5;">
        <h2 style="color:#009698;margin-top:0;">New Course Enrollment</h2>
        <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:14px;">
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Name</td>
              <td style="padding:8px;font-weight:600;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.name)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Email</td>
              <td style="padding:8px;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.email)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Phone</td>
              <td style="padding:8px;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.phone)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">County</td>
              <td style="padding:8px;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.county)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Study Level</td>
              <td style="padding:8px;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.study_level)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Referral</td>
              <td style="padding:8px;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.referral)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Course</td>
              <td style="padding:8px;border-bottom:1px solid #ebf2f5;">${escapeHtml(courseName)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Amount</td>
              <td style="padding:8px;font-weight:600;color:#009698;border-bottom:1px solid #ebf2f5;">
                KES ${Number(record.amount).toLocaleString()}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Receipt Number</td>
              <td style="padding:8px;font-weight:600;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.receipt_number || record.reference)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;">Reference</td>
              <td style="padding:8px;font-family:monospace;">${escapeHtml(record.reference)}</td></tr>
        </table>
      </div>
    `,
  })
}

export async function sendContactInquiryEmail(payload: { name: string; email: string; message: string }) {
  const resend = getResendClient()
  if (!resend) {
    throw new Error('RESEND_API_KEY is not configured')
  }

  await resend.emails.send({
    from: process.env.EMAIL_FROM || 'MedAssist Academy <onboarding@resend.dev>',
    to: process.env.CONTACT_EMAIL || process.env.CLIENT_NOTIFY_EMAIL || 'medassistacademy@gmail.com',
    replyTo: payload.email,
    subject: `New inquiry from ${payload.name}`,
    html: `
      <div style="font-family:Manrope,-apple-system,Segoe UI,sans-serif;max-width:600px;margin:0 auto;padding:32px;color:#0B213F;border:1px solid #ebf2f5;">
        <h2 style="color:#009698;margin-top:0;">New Contact Inquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(payload.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(payload.email)}</p>
        <p><strong>Message:</strong></p>
        <div style="white-space:pre-wrap;background:#f8fbfc;padding:16px;border-radius:4px;border:1px solid #ebf2f5;">${escapeHtml(payload.message)}</div>
      </div>
    `,
  })
}
