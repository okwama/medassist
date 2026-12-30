"use client"

import { useEffect, useState, use, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { OfficialFeeReceipt } from "@/components/receipt/official-fee-receipt"
import { ReceiptData } from "@/lib/receipt"
import { MaterialIcon } from "@/components/base/icon/material-icon"

function ReceiptContent({ refCode }: { refCode: string }) {
  const ref = refCode
  const searchParams = useSearchParams()
  const autoPrint = searchParams.get("print") === "1"

  const [record, setRecord] = useState<ReceiptData | null>(null)
  const [courseDuration, setCourseDuration] = useState("6 Weeks · Sat & Sun")
  const [cohortLabel, setCohortLabel] = useState("Cohort 2 (April 2027)")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const load = async () => {
      try {
        const [settingsRes, verifyRes] = await Promise.all([
          fetch("/api/public/settings"),
          fetch(`/api/paystack/verify?ref=${encodeURIComponent(ref)}`, { cache: "no-store" }),
        ])

        if (settingsRes.ok) {
          const s = await settingsRes.json()
          if (s.courseDuration) setCourseDuration(s.courseDuration)
          if (s.cohortName || s.courseStartDate) {
            setCohortLabel(`${s.cohortName || "Cohort 2"} (${s.courseStartDate || "April 2027"})`)
          }
        }

        const verifyData = await verifyRes.json()
        if (verifyRes.ok && !verifyData.error) {
          setRecord(verifyData)
          setIsLoading(false)
          return
        }

        const statusRes = await fetch(`/api/status?ref=${encodeURIComponent(ref)}`, { cache: "no-store" })
        const statusData = await statusRes.json()
        if (statusRes.ok && !statusData.error) {
          setRecord(statusData)
        } else {
          setError(statusData.error || verifyData.error || "Receipt not found.")
        }
      } catch (err: any) {
        setError("Unable to load receipt details. Please check your connection and try again.")
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [ref])

  useEffect(() => {
    if (!isLoading && record && record.status === "success" && autoPrint) {
      const timer = setTimeout(() => {
        window.print()
      }, 350)
      return () => clearTimeout(timer)
    }
  }, [isLoading, record, autoPrint])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fbfc] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="w-9 h-9 border-2 border-[#009698] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-[#475569]">Loading official fee receipt...</p>
      </div>
    )
  }

  if (error || !record || record.status !== "success") {
    return (
      <div className="min-h-screen bg-[#f8fbfc] flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#ebf2f5] p-8 space-y-4 text-center">
          <MaterialIcon name="receipt_long" className="text-3xl text-[#0B213F]" />
          <h1 className="text-xl font-semibold text-[#0B213F]">
            {record && record.status !== "success" ? "Receipt Pending Payment Confirmation" : "Receipt Not Found"}
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            {record && record.status !== "success"
              ? "An official fee receipt is issued automatically once Paystack confirms your payment."
              : error || "We could not locate a confirmed payment receipt for this reference."}
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              href="/"
              className="px-5 py-2.5 rounded bg-[#0B213F] text-white text-sm font-medium hover:bg-[#009698] transition-colors"
            >
              Back to Home
            </Link>
            <Link
              href="/contact"
              className="px-5 py-2.5 rounded border border-[#cbd5e1] text-[#0B213F] text-sm font-medium hover:bg-[#f8fbfc] transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] print:bg-white py-8 px-4 print:p-0">
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 10mm; }
          body { background: #ffffff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>

      {/* Top Action Bar — hidden when printing / saving as PDF */}
      <div className="max-w-[820px] mx-auto mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/success?ref=${encodeURIComponent(record.reference)}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B213F] hover:text-[#009698] transition-colors"
        >
          <MaterialIcon name="arrow_back" className="text-base" />
          <span>Back to Confirmation</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#009698] hover:bg-[#0B213F] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <MaterialIcon name="print" className="text-base" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* A4 Official Fee Receipt */}
      <OfficialFeeReceipt record={record} courseDuration={courseDuration} cohortLabel={cohortLabel} />
    </div>
  )
}

export default function ReceiptPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = use(params)

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8fbfc] flex flex-col items-center justify-center p-6 text-center space-y-3">
          <div className="w-9 h-9 border-2 border-[#009698] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[#475569]">Loading official fee receipt...</p>
        </div>
      }
    >
      <ReceiptContent refCode={ref} />
    </Suspense>
  )
}
