"use client"

import { useEffect, useState, useCallback, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { KinfieldNavbar } from "@/components/navigation/kinfield-navbar"
import { KinfieldFooter } from "@/components/navigation/kinfield-footer"
import { KinfieldButton } from "@/components/base/buttons/kinfield-button"
import { MaterialIcon } from "@/components/base/icon/material-icon"
import { ReceiptModal } from "@/components/receipt/receipt-modal"
import { formatOfficialReceiptNo, ReceiptData } from "@/lib/receipt"

interface VerifiedPayment {
  id?: number
  name?: string
  email?: string
  phone?: string
  county?: string
  study_level?: string
  course?: string
  receipt_number?: string
  status?: "success" | "pending" | "failed" | string
  amount?: number
  reference?: string
  created_at?: string
  paid_at?: string
  gateway_status?: string
  gateway_response?: string
  error?: string
}

function SuccessContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const ref = (
    searchParams.get("ref") ||
    searchParams.get("reference") ||
    searchParams.get("trxref") ||
    ""
  ).trim()

  const [record, setRecord] = useState<VerifiedPayment | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRechecking, setIsRechecking] = useState(false)
  const [lookupError, setLookupError] = useState("")
  const [courseStartDate, setCourseStartDate] = useState("15 August 2026")
  const [whatsappGroupLink, setWhatsappGroupLink] = useState("")
  const [previewReceiptOpen, setPreviewReceiptOpen] = useState(false)

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch("/api/public/settings")
        if (!res.ok) return
        const data = await res.json()
        setCourseStartDate(data.courseStartDate || "15 August 2026")
        setWhatsappGroupLink(data.whatsappGroupLink || "")
      } catch (err) {
        console.error("Failed to load public settings", err)
      }
    }
    loadSettings()
  }, [])

  const checkPayment = useCallback(
    async (manual = false): Promise<string | undefined> => {
      if (!ref) {
        setIsLoading(false)
        return undefined
      }

      if (manual) setIsRechecking(true)
      setLookupError("")

      try {
        const res = await fetch(`/api/paystack/verify?ref=${encodeURIComponent(ref)}`, {
          cache: "no-store",
        })
        const data: VerifiedPayment = await res.json()

        if (res.ok && !data.error) {
          setRecord(data)
          return data.status
        }

        // Fallback to local status lookup if Paystack verify returned a transient error
        const fallbackRes = await fetch(`/api/status?ref=${encodeURIComponent(ref)}`, {
          cache: "no-store",
        })
        const fallbackData: VerifiedPayment = await fallbackRes.json()
        if (fallbackRes.ok && !fallbackData.error) {
          setRecord(fallbackData)
          return fallbackData.status
        }

        setLookupError(data.error || fallbackData.error || "Could not locate this payment reference.")
        return undefined
      } catch (err: any) {
        console.error("[verify status error]:", err)
        setLookupError("Unable to verify payment right now. Please check your connection and retry.")
        return undefined
      } finally {
        setIsLoading(false)
        if (manual) setIsRechecking(false)
      }
    },
    [ref]
  )

  // Initial check + short auto-polling when M-Pesa STK push is still settling ('pending')
  useEffect(() => {
    if (!ref) {
      setIsLoading(false)
      return
    }

    let cancelled = false
    let attempts = 0
    let timer: ReturnType<typeof setTimeout> | null = null

    const run = async () => {
      const currentStatus = await checkPayment(false)
      if (cancelled) return

      if (currentStatus === "pending" && attempts < 5) {
        attempts += 1
        timer = setTimeout(run, 4000)
      }
    }

    run()

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [ref, checkPayment])

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="w-full max-w-[600px] bg-white border border-[#ebf2f5] p-10 sm:p-12 text-center space-y-4"
      >
        <div
          aria-hidden="true"
          className="mx-auto w-10 h-10 border-2 border-[#009698] border-t-transparent rounded-full animate-spin"
        />
        <h1 className="text-xl font-medium text-[#0B213F]">Verifying your payment with Paystack...</h1>
        <p className="text-sm text-gray-500">Please hold on for a moment while we confirm your transaction.</p>
      </div>
    )
  }

  // Case 1: Missing reference in URL
  if (!ref) {
    return (
      <div className="w-full max-w-[600px] bg-white border border-[#ebf2f5] p-8 sm:p-10 space-y-6">
        <div className="w-12 h-12 rounded bg-[#f8fbfc] border border-[#ebf2f5] flex items-center justify-center text-[#0B213F]">
          <MaterialIcon name="receipt_long" className="text-2xl" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-medium text-[#0B213F]">No Payment Reference Found</h1>
          <p className="text-base text-gray-600 leading-relaxed">
            We couldn&apos;t find a transaction reference in this page link. If you haven&apos;t registered yet, start at the enrollment page below.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <KinfieldButton label="Go to Enrollment" href="/checkout" variant="primary" size="md" />
          <KinfieldButton label="Contact Admissions" href="/contact" variant="navy" size="md" />
        </div>
      </div>
    )
  }

  const status = record?.status
  const studentName = record?.name || "Student"
  const displayAmount = record?.amount ? `KES ${Number(record.amount).toLocaleString()}` : "—"
  const receiptNumber = record?.receipt_number || record?.reference || ref
  const officialReceiptNo = formatOfficialReceiptNo({
    id: record?.id,
    reference: record?.reference || ref,
    paid_at: record?.paid_at,
    created_at: record?.created_at,
  })
  const receiptEmail = record?.email || "your email"
  const hasLiveWhatsappLink =
    Boolean(whatsappGroupLink) && !whatsappGroupLink.includes("chat.whatsapp.com/mock")

  // Case 2: Confirmed / Paid ('success')
  if (status === "success") {
    const receiptRecord: ReceiptData = {
      id: record?.id,
      reference: record?.reference || ref,
      name: studentName,
      email: record?.email || "",
      phone: record?.phone,
      county: record?.county,
      study_level: record?.study_level,
      course: record?.course,
      amount: Number(record?.amount || 0),
      status: "success",
      receipt_number: record?.receipt_number,
      created_at: record?.created_at,
      paid_at: record?.paid_at,
    }

    return (
      <>
        <div className="w-full max-w-[640px] bg-white border border-[#ebf2f5] p-8 sm:p-10 space-y-7">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#ebf2f5]">
            <div className="flex items-center gap-2 text-sm font-normal text-[#0B213F]">
              <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
              <span>Step 3 of 3 · Enrollment Confirmed</span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-teal-50 border border-teal-200 text-sm font-medium text-[#007678]">
              <MaterialIcon name="check_circle" className="text-base" />
              <span>Paid</span>
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B213F]">
              Welcome to MedAssist Academy, {studentName}
            </h1>
            <p className="text-base text-gray-600 leading-relaxed">
              Your tuition payment has been verified via Paystack and your spot in the cohort is officially reserved.
            </p>
          </div>

          {/* Receipt Summary */}
          <dl className="bg-[#f8fbfc] border border-[#ebf2f5] p-5 sm:p-6 space-y-3.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-gray-500">Official Receipt No.</dt>
              <dd className="font-mono font-semibold text-[#0B213F] text-right">{officialReceiptNo}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
              <dt className="text-gray-500">Amount Paid</dt>
              <dd className="font-semibold text-[#009698]">{displayAmount}</dd>
            </div>
            {record?.course && (
              <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
                <dt className="text-gray-500">Programme</dt>
                <dd className="font-medium text-[#0B213F] text-right">{record.course}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
              <dt className="text-gray-500">Cohort Start Date</dt>
              <dd className="font-medium text-[#0B213F] text-right">{courseStartDate}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
              <dt className="text-gray-500">Gateway Receipt / Ref</dt>
              <dd className="font-mono text-[#0B213F] text-right break-all">{receiptNumber}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
              <dt className="text-gray-500">Receipt Emailed To</dt>
              <dd className="font-medium text-[#0B213F] text-right break-all">{receiptEmail}</dd>
            </div>
          </dl>

          {/* Official Fee Receipt View & PDF Download Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPreviewReceiptOpen(true)}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#0B213F] hover:bg-[#061527] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <MaterialIcon name="receipt_long" className="text-lg" />
              <span>View Official Receipt</span>
            </button>
            <a
              href={`/receipt/${encodeURIComponent(receiptRecord.reference)}?print=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-[#cbd5e1] bg-white hover:bg-[#f8fbfc] text-sm font-medium text-[#0B213F] transition-colors"
            >
              <MaterialIcon name="print" className="text-lg text-[#009698]" />
              <span>Download / Print PDF</span>
            </a>
          </div>

          {/* Cohort Access CTA — strictly gated to verified payments */}
          <div className="space-y-3 pt-1">
            {hasLiveWhatsappLink ? (
              <a
                href={whatsappGroupLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded bg-[#009698] hover:bg-[#0B213F] text-white text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009698]"
              >
                <MaterialIcon name="forum" className="text-xl" />
                <span>Join Official Cohort WhatsApp Group</span>
                <MaterialIcon name="arrow_forward" className="text-base" />
              </a>
            ) : (
              <div className="p-4 rounded bg-[#f8fbfc] border border-[#ebf2f5] text-sm text-gray-600 leading-relaxed">
                We have sent your official fee receipt and onboarding instructions to{" "}
                <strong className="text-[#0B213F]">{receiptEmail}</strong>.
              </div>
            )}

            <button
              type="button"
              onClick={() => router.push("/")}
              className="w-full min-h-[48px] px-6 py-3 rounded border border-[#ebf2f5] bg-white hover:bg-[#f8fbfc] text-base font-medium text-[#0B213F] transition-colors cursor-pointer"
            >
              Return to Homepage
            </button>
          </div>
        </div>

        <ReceiptModal
          record={previewReceiptOpen ? receiptRecord : null}
          onClose={() => setPreviewReceiptOpen(false)}
        />
      </>
    )
  }

  // Case 3: Pending / Ongoing (e.g. M-Pesa STK prompt still being completed)
  if (status === "pending") {
    return (
      <div className="w-full max-w-[640px] bg-white border border-[#ebf2f5] p-8 sm:p-10 space-y-6">
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#ebf2f5]">
          <div className="flex items-center gap-2 text-sm font-normal text-[#0B213F]">
            <span className="w-1 h-1 bg-amber-500" aria-hidden="true" />
            <span>Awaiting Confirmation</span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-amber-50 border border-amber-200 text-sm font-medium text-amber-800">
            <MaterialIcon name="schedule" className="text-base" />
            <span>Pending</span>
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B213F]">
            Payment Pending Confirmation
          </h1>
          <p className="text-base text-gray-600 leading-relaxed">
            If you just entered your M-Pesa PIN, Safaricom may take a few seconds to confirm your payment with Paystack. Click below to refresh your status.
          </p>
        </div>

        <dl className="bg-[#f8fbfc] border border-[#ebf2f5] p-5 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Student</dt>
            <dd className="font-medium text-[#0B213F] text-right">{studentName}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
            <dt className="text-gray-500">Amount</dt>
            <dd className="font-medium text-[#0B213F] text-right">{displayAmount}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
            <dt className="text-gray-500">Reference</dt>
            <dd className="font-mono text-[#0B213F] text-right break-all">{ref}</dd>
          </div>
        </dl>

        <div className="space-y-3 pt-1">
          <KinfieldButton
            type="button"
            disabled={isRechecking}
            onClick={() => checkPayment(true)}
            label={isRechecking ? "Checking with Paystack..." : "Re-check Payment Status"}
            icon="refresh"
            variant="primary"
            size="lg"
            className="w-full min-h-[48px]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href="/checkout"
              className="min-h-[48px] inline-flex items-center justify-center px-5 py-3 rounded border border-[#ebf2f5] bg-white hover:bg-[#f8fbfc] text-sm font-medium text-[#0B213F] transition-colors"
            >
              Start New Payment
            </Link>
            <Link
              href="/contact"
              className="min-h-[48px] inline-flex items-center justify-center px-5 py-3 rounded border border-[#ebf2f5] bg-white hover:bg-[#f8fbfc] text-sm font-medium text-[#0B213F] transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Case 4: Failed / Abandoned / Lookup Error
  return (
    <div className="w-full max-w-[640px] bg-white border border-[#ebf2f5] p-8 sm:p-10 space-y-6">
      <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#ebf2f5]">
        <div className="flex items-center gap-2 text-sm font-normal text-[#0B213F]">
          <span className="w-1 h-1 bg-red-600" aria-hidden="true" />
          <span>Payment Incomplete</span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-red-50 border border-red-200 text-sm font-medium text-red-700">
          <MaterialIcon name="error_outline" className="text-base" />
          <span>Not Confirmed</span>
        </span>
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B213F]">
          Payment Could Not Be Confirmed
        </h1>
        <p className="text-base text-gray-600 leading-relaxed">
          {lookupError ||
            (record?.gateway_response
              ? `Paystack reported: ${record.gateway_response}. No enrollment charge was completed.`
              : "Your payment was cancelled or did not complete. You can try again below or reach out to admissions with your reference.")}
        </p>
      </div>

      <dl className="bg-[#f8fbfc] border border-[#ebf2f5] p-5 space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-gray-500">Reference</dt>
          <dd className="font-mono text-[#0B213F] text-right break-all">{ref}</dd>
        </div>
        {record?.amount && (
          <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
            <dt className="text-gray-500">Amount</dt>
            <dd className="font-medium text-[#0B213F] text-right">{displayAmount}</dd>
          </div>
        )}
      </dl>

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <KinfieldButton
          label="Try Payment Again"
          href="/checkout"
          icon="arrow_forward"
          variant="primary"
          size="lg"
          className="flex-1 min-h-[48px]"
        />
        <Link
          href="/contact"
          className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded border border-[#ebf2f5] bg-white hover:bg-[#f8fbfc] text-base font-medium text-[#0B213F] transition-colors"
        >
          Contact Admissions
        </Link>
      </div>
    </div>
  )
}

export default function SuccessPage() {
  const router = useRouter()

  return (
    <div className="font-sans antialiased text-[#0B213F] bg-white min-h-screen flex flex-col">
      <KinfieldNavbar onEnrollClick={() => router.push("/checkout")} />

      <main className="flex-grow bg-[#f8fbfc] border-b border-[#ebf2f5] flex items-center justify-center py-16 md:py-24 px-6">
        <Suspense
          fallback={
            <div className="w-full max-w-[600px] bg-white border border-[#ebf2f5] p-10 text-center space-y-4">
              <div
                aria-hidden="true"
                className="mx-auto w-10 h-10 border-2 border-[#009698] border-t-transparent rounded-full animate-spin"
              />
              <p className="text-sm text-gray-500">Loading payment confirmation...</p>
            </div>
          }
        >
          <SuccessContent />
        </Suspense>
      </main>

      <KinfieldFooter />
    </div>
  )
}
