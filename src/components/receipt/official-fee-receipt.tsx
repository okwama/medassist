"use client"

import React from "react"
import {
  buildFeeBreakdown,
  formatKesCurrency,
  formatOfficialReceiptNo,
  formatReceiptDate,
  formatStudentRegNo,
  numberToKesWords,
  ReceiptData,
} from "@/lib/receipt"

interface OfficialFeeReceiptProps {
  record: ReceiptData
  courseDuration?: string
  cohortLabel?: string
  className?: string
}

export function OfficialFeeReceipt({
  record,
  courseDuration = "6 Weeks · Sat & Sun",
  cohortLabel = "Cohort 2 (April 2027)",
  className = "",
}: OfficialFeeReceiptProps) {
  const officialReceiptNo = formatOfficialReceiptNo(record)
  const studentRegNo = formatStudentRegNo(record)
  const { dateStr, dateTimeStr } = formatReceiptDate(record.paid_at || record.created_at)
  const courseName = record.course || "Medical Virtual Assistant Programme"
  const amount = Number(record.amount) || 0
  const isPaid = record.status === "success"
  const feeItems = buildFeeBreakdown(amount, courseName)
  const amountWords = numberToKesWords(amount)
  const gatewayReceipt = record.receipt_number || record.reference

  return (
    <article
      aria-label={`Official Fee Receipt ${officialReceiptNo}`}
      className={`receipt-sheet bg-white text-[#0B213F] border border-[#cbd5e1] max-w-[820px] w-full mx-auto font-sans shadow-sm print:shadow-none print:border-[#94a3b8] ${className}`}
      style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}
    >
      <div className="p-6 sm:p-9 space-y-5">
        {/* ── 1. INSTITUTIONAL HEADER ────────────────────────────────────────── */}
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-5 border-b-2 border-[#0B213F]">
          <div className="flex items-start gap-4">
            {/* Real MedAssist Crest & Wordmark (standard img for instant print rendering) */}
            <img
              src="/logo.svg"
              alt="MedAssist Academy"
              className="h-14 sm:h-16 w-auto object-contain shrink-0"
            />
            <div className="space-y-0.5 text-xs text-[#475569] pt-0.5">
              <p className="text-sm font-semibold text-[#0B213F]">
                MedAssist Healthcare Virtual Assistant Academy
              </p>
              <p>Nairobi, Kenya · Global Remote Clinical Training</p>
              <p>Web: medassistva.co.ke · Email: info@medassistva.co.ke</p>
              <p>Admissions &amp; Accounts Tel: +254 143 869 393</p>
            </div>
          </div>

          <div className="sm:text-right space-y-2 shrink-0">
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-wide text-[#0B213F] leading-none">
              FEE RECEIPT
            </h1>
            <div className="inline-block bg-[#0B213F] text-white px-3.5 py-1.5 text-xs font-semibold tracking-wide">
              Receipt No. : {officialReceiptNo}
            </div>
            <p className="text-xs text-[#334155] font-medium">
              Date : <span className="font-semibold text-[#0B213F]">{dateStr}</span>
            </p>
          </div>
        </header>

        {/* ── 2. STUDENT & PROGRAMME DETAILS ─────────────────────────────────── */}
        <section>
          <div className="inline-block bg-[#0B213F] text-white text-[11px] font-semibold tracking-wider px-4 py-1.5">
            STUDENT DETAILS
          </div>
          <div className="border border-[#cbd5e1] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-xs">
            <div className="grid grid-cols-[125px_10px_1fr] items-baseline">
              <span className="text-[#475569]">Name of Student</span>
              <span className="text-[#64748b]">:</span>
              <span className="font-semibold text-[#0B213F] text-sm">{record.name}</span>
            </div>

            <div className="grid grid-cols-[125px_10px_1fr] items-baseline">
              <span className="text-[#475569]">Course</span>
              <span className="text-[#64748b]">:</span>
              <span className="font-semibold text-[#0B213F]">{courseName}</span>
            </div>

            <div className="grid grid-cols-[125px_10px_1fr] items-baseline">
              <span className="text-[#475569]">Reg. / Student ID</span>
              <span className="text-[#64748b]">:</span>
              <span className="font-mono font-semibold text-[#0B213F]">{studentRegNo}</span>
            </div>

            <div className="grid grid-cols-[125px_10px_1fr] items-baseline">
              <span className="text-[#475569]">Batch / Session</span>
              <span className="text-[#64748b]">:</span>
              <span className="font-semibold text-[#0B213F]">{cohortLabel}</span>
            </div>

            <div className="grid grid-cols-[125px_10px_1fr] items-baseline">
              <span className="text-[#475569]">Email Address</span>
              <span className="text-[#64748b]">:</span>
              <span className="font-medium text-[#0B213F] break-all">{record.email}</span>
            </div>

            <div className="grid grid-cols-[125px_10px_1fr] items-baseline">
              <span className="text-[#475569]">Program Duration</span>
              <span className="text-[#64748b]">:</span>
              <span className="font-medium text-[#0B213F]">{courseDuration}</span>
            </div>

            <div className="grid grid-cols-[125px_10px_1fr] items-baseline">
              <span className="text-[#475569]">Phone Number</span>
              <span className="text-[#64748b]">:</span>
              <span className="font-medium text-[#0B213F]">{record.phone || "—"}</span>
            </div>

            <div className="grid grid-cols-[125px_10px_1fr] items-baseline">
              <span className="text-[#475569]">Mode of Study</span>
              <span className="text-[#64748b]">:</span>
              <span className="font-semibold text-[#0B213F]">Online (Live Interactive)</span>
            </div>

            <div className="grid grid-cols-[125px_10px_1fr] items-baseline">
              <span className="text-[#475569]">County / Location</span>
              <span className="text-[#64748b]">:</span>
              <span className="font-medium text-[#0B213F]">{record.county || "—"}</span>
            </div>

            <div className="grid grid-cols-[125px_10px_1fr] items-baseline">
              <span className="text-[#475569]">Background</span>
              <span className="text-[#64748b]">:</span>
              <span className="font-medium text-[#0B213F]">{record.study_level || "Working Professional"}</span>
            </div>
          </div>
        </section>

        {/* ── 3. ITEMIZED FEE DETAILS TABLE ──────────────────────────────────── */}
        <section>
          <div className="bg-[#0B213F] text-white text-[11px] font-semibold tracking-wider px-4 py-2">
            FEE DETAILS
          </div>
          <div className="border border-t-0 border-[#cbd5e1] overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="bg-[#f8fbfc] border-b border-[#cbd5e1] text-[#0B213F] font-semibold">
                  <th className="py-2.5 px-3 text-center w-14 border-r border-[#e2e8f0]">Sl. No.</th>
                  <th className="py-2.5 px-4 text-left border-r border-[#e2e8f0]">Particulars</th>
                  <th className="py-2.5 px-4 text-left border-r border-[#e2e8f0] hidden sm:table-cell">
                    Description
                  </th>
                  <th className="py-2.5 px-4 text-right w-36">Amount (KES)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0]">
                {feeItems.map((item) => (
                  <tr key={item.slNo}>
                    <td className="py-2.5 px-3 text-center text-[#475569] border-r border-[#e2e8f0] tabular-nums">
                      {item.slNo}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-[#0B213F] border-r border-[#e2e8f0]">
                      <div>{item.particulars}</div>
                      <div className="text-[11px] text-[#64748b] sm:hidden mt-0.5">{item.description}</div>
                    </td>
                    <td className="py-2.5 px-4 text-[#475569] border-r border-[#e2e8f0] hidden sm:table-cell">
                      {item.description}
                    </td>
                    <td className="py-2.5 px-4 text-right font-medium text-[#0B213F] tabular-nums">
                      {formatKesCurrency(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#cbd5e1] bg-[#f8fbfc]">
                  <td colSpan={2} className="py-2 px-4 text-right font-medium text-[#475569] sm:hidden">
                    Subtotal
                  </td>
                  <td colSpan={3} className="py-2 px-4 text-right font-medium text-[#475569] hidden sm:table-cell">
                    SUBTOTAL
                  </td>
                  <td className="py-2 px-4 text-right font-semibold text-[#0B213F] tabular-nums border-l border-[#e2e8f0]">
                    KES {formatKesCurrency(amount)}
                  </td>
                </tr>
                <tr className="border-t border-[#cbd5e1] bg-[#effbfb]">
                  <td colSpan={2} className="py-3 px-4 text-right font-bold text-[#0B213F] sm:hidden">
                    TOTAL AMOUNT PAID
                  </td>
                  <td colSpan={3} className="py-3 px-4 text-right font-bold text-[#0B213F] hidden sm:table-cell">
                    TOTAL AMOUNT PAID
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-sm text-[#009698] tabular-nums border-l border-[#cbd5e1]">
                    KES {formatKesCurrency(amount)}
                  </td>
                </tr>
                <tr className="border-t border-[#cbd5e1] bg-white">
                  <td colSpan={2} className="py-2 px-4 text-right font-semibold text-[#475569] sm:hidden">
                    Balance Due
                  </td>
                  <td colSpan={3} className="py-2 px-4 text-right font-semibold text-[#475569] hidden sm:table-cell">
                    BALANCE DUE
                  </td>
                  <td className="py-2 px-4 text-right font-semibold text-[#0B213F] tabular-nums border-l border-[#e2e8f0]">
                    KES {isPaid ? "0.00" : formatKesCurrency(amount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* ── 4. PAYMENT DETAILS ─────────────────────────────────────────────── */}
        <section>
          <div className="inline-block bg-[#0B213F] text-white text-[11px] font-semibold tracking-wider px-4 py-1.5">
            PAYMENT DETAILS
          </div>
          <div className="border border-[#cbd5e1] p-4 sm:p-5 space-y-2.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-[135px_10px_1fr] items-baseline gap-y-1">
              <span className="text-[#475569]">Amount in Words</span>
              <span className="text-[#64748b] hidden sm:inline">:</span>
              <span className="font-semibold text-[#0B213F] italic">{amountWords}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 pt-1">
              <div className="grid grid-cols-[135px_10px_1fr] items-baseline">
                <span className="text-[#475569]">Gateway Receipt No.</span>
                <span className="text-[#64748b]">:</span>
                <span className="font-mono font-semibold text-[#009698] break-all">{gatewayReceipt}</span>
              </div>

              <div className="grid grid-cols-[135px_10px_1fr] items-baseline">
                <span className="text-[#475569]">Dated</span>
                <span className="text-[#64748b]">:</span>
                <span className="font-medium text-[#0B213F]">{dateTimeStr}</span>
              </div>

              <div className="grid grid-cols-[135px_10px_1fr] items-baseline">
                <span className="text-[#475569]">Merchant Ref. ID</span>
                <span className="text-[#64748b]">:</span>
                <span className="font-mono text-[#0B213F] break-all">{record.reference}</span>
              </div>

              <div className="grid grid-cols-[135px_10px_1fr] items-baseline">
                <span className="text-[#475569]">Payment Channel</span>
                <span className="text-[#64748b]">:</span>
                <span className="font-medium text-[#0B213F]">Paystack (M-Pesa / Card)</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── 5. NOTES & OFFICIAL STAMP / AUTHORIZATION ──────────────────────── */}
        <section className="border border-[#cbd5e1] p-4 text-[11px] text-[#475569] leading-relaxed">
          <p className="font-bold text-[#0B213F] mb-1.5">NOTE :</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
            <p>• This fee covers the 6-week Medical Virtual Assistant training programme and sandbox labs.</p>
            <p>• Student access to live Zoom sessions and cohort WhatsApp onboarding is granted upon enrollment.</p>
            <p>• All classes, EHR practicals, and capstone reviews are conducted online.</p>
            <p>• This is a computer-generated official receipt and is valid without a physical ink signature.</p>
          </div>
        </section>

        {/* Signature & Official Digital Stamp */}
        <footer className="pt-2 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Circular Official Institutional Stamp SVG */}
            <svg
              width="92"
              height="92"
              viewBox="0 0 120 120"
              aria-label="MedAssist Academy Verified Paid Stamp"
              className="shrink-0 select-none"
            >
              <defs>
                <path
                  id="stampTopArc"
                  d="M 18,60 A 42,42 0 1,1 102,60"
                />
                <path
                  id="stampBottomArc"
                  d="M 102,60 A 42,42 0 1,1 18,60"
                />
              </defs>
              <circle cx="60" cy="60" r="55" fill="none" stroke="#0B213F" strokeWidth="2.5" strokeDasharray="3 1.5" />
              <circle cx="60" cy="60" r="50" fill="none" stroke="#0B213F" strokeWidth="1.5" />
              <circle cx="60" cy="60" r="32" fill="none" stroke="#009698" strokeWidth="1.2" />
              <text fill="#0B213F" fontSize="8.5" fontWeight="700" letterSpacing="1.6">
                <textPath href="#stampTopArc" startOffset="50%" textAnchor="middle">
                  MEDASSIST ACADEMY
                </textPath>
              </text>
              <text fill="#0B213F" fontSize="7.5" fontWeight="600" letterSpacing="1.3">
                <textPath href="#stampBottomArc" startOffset="50%" textAnchor="middle">
                  OFFICIAL FEE RECEIPT
                </textPath>
              </text>
              <text x="60" y="56" textAnchor="middle" fill="#009698" fontSize="9.5" fontWeight="800" letterSpacing="0.8">
                {isPaid ? "PAID" : "PENDING"}
              </text>
              <text x="60" y="67" textAnchor="middle" fill="#0B213F" fontSize="6.8" fontWeight="600">
                {dateStr}
              </text>
            </svg>

            <div className="space-y-1 text-xs">
              <p className="text-[11px] text-[#64748b]">Approved for Accounts &amp; Admissions</p>
              {/* Stylized Vector Signature */}
              <svg width="128" height="32" viewBox="0 0 160 40" aria-hidden="true" className="text-[#0B213F]">
                <path
                  d="M8 30 C18 10, 28 8, 30 24 C32 32, 42 14, 52 18 C58 21, 55 30, 65 26 C76 21, 86 10, 96 22 C104 31, 118 15, 134 19 C142 21, 148 18, 154 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <p className="font-semibold text-[#0B213F]">For Accounts Dept. · MedAssist Academy</p>
              <p className="text-[11px] text-[#64748b]">Verified via Paystack Payment Gateway</p>
            </div>
          </div>

          <div className="text-left sm:text-right space-y-1.5 text-xs border-t sm:border-t-0 pt-3 sm:pt-0 border-[#e2e8f0] w-full sm:w-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#effbfb] border border-[#99f6e4] text-[#007678] font-semibold text-xs">
              <span>{isPaid ? "✓ Payment Confirmed — Paid in Full" : "Payment Pending"}</span>
            </div>
            <p className="text-[11px] text-[#64748b]">
              Verify online: <span className="font-mono text-[#0B213F]">medassistva.co.ke/receipt/{record.reference}</span>
            </p>
          </div>
        </footer>
      </div>

      {/* ── 6. INSTITUTIONAL BOTTOM BAR ────────────────────────────────────── */}
      <div className="bg-[#0B213F] text-white text-center py-2.5 px-4 text-xs font-medium tracking-wide">
        Thank you for your payment · MedAssist Academy — Learn · Get Certified · Go Global
      </div>
    </article>
  )
}
