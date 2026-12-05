import { Resend } from 'resend'
import { getSiteSetting, initDb } from '@/lib/db'
import {
  buildFeeBreakdown,
  formatKesCurrency,
  formatOfficialReceiptNo,
  formatReceiptDate,
  formatStudentRegNo,
  numberToKesWords,
} from '@/lib/receipt'
import { PaymentRecord } from '@/types'

function getResendClient(): Resend | null {
  const key = process.env.RESEND_API_KEY?.trim()
  if (!key || key === 're_your_resend_api_key_here' || !key.startsWith('re_')) {
    return null
  }
  return new Resend(key)
}

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function getEmailContext() {
  await initDb()
  const rawAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || 'https://medassistva.co.ke'
  const appUrl = rawAppUrl.replace(/\/$/, '')

  return {
    appUrl,
    waLink: await getSiteSetting('whatsapp_group_link', process.env.WHATSAPP_GROUP_LINK || ''),
    courseName: await getSiteSetting(
      'course_name',
      process.env.COURSE_NAME || 'Medical Virtual Assistant Programme'
    ),
    courseDuration: await getSiteSetting(
      'course_duration',
      process.env.COURSE_DURATION || '6 Weeks · Sat & Sun'
    ),
    startDate: await getSiteSetting(
      'course_start_date',
      process.env.COURSE_START_DATE || '15 August 2026'
    ),
  }
}

export async function sendStudentEmail(
  record: PaymentRecord,
  options?: { strict?: boolean }
) {
  const resend = getResendClient()
  if (!resend) {
    const msg =
      'RESEND_API_KEY is missing or still set to a placeholder in environment variables.'
    console.warn(`[email]: ${msg}`)
    if (options?.strict) {
      throw new Error(msg)
    }
    return
  }

  const { appUrl, waLink, courseName, courseDuration, startDate } = await getEmailContext()
  const officialReceiptNo = formatOfficialReceiptNo(record)
  const studentRegNo = formatStudentRegNo(record)
  const { dateStr, dateTimeStr } = formatReceiptDate(record.paid_at || record.created_at)
  const amount = Number(record.amount) || 0
  const feeItems = buildFeeBreakdown(amount, record.course || courseName)
  const amountWords = numberToKesWords(amount)
  const gatewayReceipt = record.receipt_number || record.reference
  const printableUrl = `${appUrl}/receipt/${encodeURIComponent(record.reference)}?print=1`
  const hasLiveWaLink = Boolean(waLink) && !waLink.includes('chat.whatsapp.com/mock')

  const feeRowsHtml = feeItems
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;color:#475569;text-align:center;font-size:13px;">${item.slNo}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#0B213F;font-size:13px;">
          <div style="font-weight:600;">${escapeHtml(item.particulars)}</div>
          <div style="color:#64748b;font-size:12px;margin-top:2px;">${escapeHtml(item.description)}</div>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;color:#0B213F;font-weight:600;text-align:right;font-size:13px;white-space:nowrap;">
          ${formatKesCurrency(item.amount)}
        </td>
      </tr>`
    )
    .join('')

  const waButtonHtml = hasLiveWaLink
    ? `
      <a href="${escapeHtml(waLink)}"
         style="display:inline-block;background:#009698;color:#ffffff;padding:12px 22px;
                border-radius:4px;text-decoration:none;font-weight:600;font-size:14px;margin-right:10px;margin-bottom:8px;">
        Join Cohort WhatsApp Group
      </a>
    `
    : ''

  const fromAddress = process.env.EMAIL_FROM?.trim() || 'MedAssist Academy <onboarding@resend.dev>'

  const { error } = await resend.emails.send({
    from: fromAddress,
    to: record.email,
    subject: `Official Fee Receipt (${officialReceiptNo}) — ${record.course || courseName}`,
    html: `
      <div style="background:#f1f5f9;padding:24px 12px;font-family:Manrope,-apple-system,Segoe UI,Arial,sans-serif;color:#0B213F;">
        <div style="max-width:680px;margin:0 auto;background:#ffffff;border:1px solid #cbd5e1;">
          <!-- Header -->
          <div style="padding:28px 28px 20px;border-bottom:2px solid #0B213F;">
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="vertical-align:top;">
                  <div style="font-size:19px;font-weight:800;color:#0B213F;">MedAssist Academy</div>
                  <div style="font-size:12px;color:#475569;margin-top:4px;line-height:1.5;">
                    Healthcare Virtual Assistant Academy · Nairobi, Kenya<br/>
                    medassistva.co.ke · medassistacademy@gmail.com
                  </div>
                </td>
                <td style="vertical-align:top;text-align:right;">
                  <div style="font-size:20px;font-weight:800;color:#0B213F;letter-spacing:0.5px;">FEE RECEIPT</div>
                  <div style="display:inline-block;background:#0B213F;color:#ffffff;padding:5px 10px;font-size:11px;font-weight:700;margin-top:6px;">
                    Receipt No. : ${escapeHtml(officialReceiptNo)}
                  </div>
                  <div style="font-size:12px;color:#475569;margin-top:6px;">Date : <strong>${escapeHtml(dateStr)}</strong></div>
                </td>
              </tr>
            </table>
          </div>

          <div style="padding:24px 28px;">
            <p style="margin:0 0 18px;font-size:14px;color:#334155;line-height:1.6;">
              Dear <strong>${escapeHtml(record.name)}</strong>, thank you for enrolling at MedAssist Academy. Your tuition payment has been verified and your spot in the cohort starting <strong>${escapeHtml(startDate)}</strong> is confirmed.
            </p>

            <!-- Student Details -->
            <div style="display:inline-block;background:#0B213F;color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.8px;padding:5px 12px;">
              STUDENT DETAILS
            </div>
            <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;margin-bottom:20px;font-size:13px;">
              <tr>
                <td style="padding:9px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;width:36%;">Student Name</td>
                <td style="padding:9px 12px;font-weight:600;color:#0B213F;border-bottom:1px solid #e2e8f0;">${escapeHtml(record.name)}</td>
              </tr>
              <tr>
                <td style="padding:9px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Reg. / Student ID</td>
                <td style="padding:9px 12px;font-family:monospace;font-weight:600;color:#0B213F;border-bottom:1px solid #e2e8f0;">${escapeHtml(studentRegNo)}</td>
              </tr>
              <tr>
                <td style="padding:9px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Programme</td>
                <td style="padding:9px 12px;font-weight:600;color:#0B213F;border-bottom:1px solid #e2e8f0;">${escapeHtml(record.course || courseName)} (${escapeHtml(courseDuration)})</td>
              </tr>
              <tr>
                <td style="padding:9px 12px;color:#64748b;border-bottom:1px solid #e2e8f0;">Mode &amp; Start Date</td>
                <td style="padding:9px 12px;font-weight:600;color:#0B213F;border-bottom:1px solid #e2e8f0;">Live Online · Starts ${escapeHtml(startDate)}</td>
              </tr>
              <tr>
                <td style="padding:9px 12px;color:#64748b;">Phone &amp; Location</td>
                <td style="padding:9px 12px;color:#0B213F;">${escapeHtml(record.phone)} · ${escapeHtml(record.county)}</td>
              </tr>
            </table>

            <!-- Fee Breakdown Table -->
            <div style="background:#0B213F;color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.8px;padding:7px 12px;">
              FEE DETAILS
            </div>
            <table style="width:100%;border-collapse:collapse;border:1px solid #cbd5e1;border-top:none;margin-bottom:20px;">
              <thead>
                <tr style="background:#f8fbfc;border-bottom:1px solid #cbd5e1;">
                  <th style="padding:8px;font-size:12px;color:#0B213F;text-align:center;width:48px;">#</th>
                  <th style="padding:8px 12px;font-size:12px;color:#0B213F;text-align:left;">Particulars</th>
                  <th style="padding:8px 12px;font-size:12px;color:#0B213F;text-align:right;">Amount (KES)</th>
                </tr>
              </thead>
              <tbody>
                ${feeRowsHtml}
              </tbody>
              <tfoot>
                <tr style="background:#effbfb;border-top:1px solid #cbd5e1;">
                  <td colspan="2" style="padding:11px 12px;text-align:right;font-weight:700;font-size:13px;color:#0B213F;">TOTAL AMOUNT PAID</td>
                  <td style="padding:11px 12px;text-align:right;font-weight:800;font-size:14px;color:#009698;white-space:nowrap;">KES ${formatKesCurrency(amount)}</td>
                </tr>
                <tr style="background:#ffffff;border-top:1px solid #e2e8f0;">
                  <td colspan="2" style="padding:8px 12px;text-align:right;font-weight:600;font-size:12px;color:#64748b;">BALANCE DUE</td>
                  <td style="padding:8px 12px;text-align:right;font-weight:700;font-size:12px;color:#0B213F;">KES 0.00</td>
                </tr>
              </tfoot>
            </table>

            <!-- Payment Details -->
            <div style="background:#f8fbfc;border:1px solid #cbd5e1;padding:14px 16px;font-size:12px;line-height:1.7;margin-bottom:24px;">
              <div><strong>Amount in Words:</strong> <em>${escapeHtml(amountWords)}</em></div>
              <div><strong>Gateway Receipt No.:</strong> <span style="font-family:monospace;color:#009698;font-weight:700;">${escapeHtml(gatewayReceipt)}</span></div>
              <div><strong>Merchant Reference:</strong> <span style="font-family:monospace;">${escapeHtml(record.reference)}</span> · <strong>Paid On:</strong> ${escapeHtml(dateTimeStr)}</div>
            </div>

            <!-- Action Buttons -->
            <div style="margin:24px 0 8px;">
              ${waButtonHtml}
              <a href="${escapeHtml(printableUrl)}"
                 style="display:inline-block;background:#0B213F;color:#ffffff;padding:12px 22px;
                        border-radius:4px;text-decoration:none;font-weight:600;font-size:14px;margin-bottom:8px;">
                View &amp; Download Official PDF Receipt
              </a>
            </div>
          </div>

          <!-- Footer Bar -->
          <div style="background:#0B213F;color:#ffffff;text-align:center;padding:12px 16px;font-size:12px;">
            Thank you for your payment · MedAssist Academy — Learn · Get Certified · Go Global
          </div>
        </div>
      </div>
    `,
  })

  if (error) {
    const hint =
      fromAddress.includes('onboarding@resend.dev')
        ? ' (Verify medassistva.co.ke in Resend Dashboard -> Domains and set EMAIL_FROM="MedAssist Academy <admissions@medassistva.co.ke>" in Vercel to send to external student emails.)'
        : ''
    const errMsg = `Resend API error: ${error.message}${hint}`
    console.error(`[email sendStudentEmail failed]: ${errMsg}`)
    throw new Error(errMsg)
  }
}

export async function sendClientNotification(record: PaymentRecord) {
  const resend = getResendClient()
  if (!resend) {
    console.warn('[email]: RESEND_API_KEY is not configured; skipping admin notification email.')
    return
  }

  const { appUrl, courseName } = await getEmailContext()
  const officialReceiptNo = formatOfficialReceiptNo(record)
  const receiptUrl = `${appUrl}/receipt/${encodeURIComponent(record.reference)}`

  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM?.trim() || 'MedAssist Academy <onboarding@resend.dev>',
    to: process.env.CLIENT_NOTIFY_EMAIL?.trim() || 'medassistacademy@gmail.com',
    subject: `New Enrollment (${officialReceiptNo}) — ${record.name} · KES ${Number(record.amount).toLocaleString()}`,
    html: `
      <div style="font-family:Manrope,-apple-system,Segoe UI,sans-serif;max-width:600px;margin:0 auto;padding:28px;color:#0B213F;border:1px solid #cbd5e1;">
        <h2 style="color:#009698;margin-top:0;">New Confirmed Enrollment</h2>
        <table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px;">
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Receipt No.</td>
              <td style="padding:8px;font-weight:700;border-bottom:1px solid #ebf2f5;">${escapeHtml(officialReceiptNo)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Student</td>
              <td style="padding:8px;font-weight:600;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.name)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Email</td>
              <td style="padding:8px;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.email)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Phone</td>
              <td style="padding:8px;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.phone)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">County / Level</td>
              <td style="padding:8px;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.county)} · ${escapeHtml(record.study_level)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Programme</td>
              <td style="padding:8px;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.course || courseName)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Amount Paid</td>
              <td style="padding:8px;font-weight:700;color:#009698;border-bottom:1px solid #ebf2f5;">KES ${Number(record.amount).toLocaleString()}</td></tr>
          <tr><td style="padding:8px;color:#64748b;border-bottom:1px solid #ebf2f5;">Gateway Receipt</td>
              <td style="padding:8px;font-family:monospace;border-bottom:1px solid #ebf2f5;">${escapeHtml(record.receipt_number || record.reference)}</td></tr>
          <tr><td style="padding:8px;color:#64748b;">Merchant Ref</td>
              <td style="padding:8px;font-family:monospace;">${escapeHtml(record.reference)}</td></tr>
        </table>
        <a href="${escapeHtml(receiptUrl)}"
           style="display:inline-block;background:#0B213F;color:#ffffff;padding:10px 18px;border-radius:4px;text-decoration:none;font-size:13px;font-weight:600;">
          Open Official Receipt
        </a>
      </div>
    `,
  })

  if (error) {
    console.error(`[email sendClientNotification failed]: ${error.message}`)
  }
}

export async function sendContactInquiryEmail(payload: { name: string; email: string; message: string }) {
  const resend = getResendClient()
  if (!resend) {
    throw new Error('RESEND_API_KEY is not configured')
  }

  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM?.trim() || 'MedAssist Academy <onboarding@resend.dev>',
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

  if (error) {
    throw new Error(`Resend error: ${error.message}`)
  }
}
