"use client"

import React, { useEffect, useId, useRef, useState } from "react"
import { OfficialFeeReceipt } from "@/components/receipt/official-fee-receipt"
import { formatOfficialReceiptNo, ReceiptData } from "@/lib/receipt"
import { MaterialIcon } from "@/components/base/icon/material-icon"

interface ReceiptModalProps {
  record: ReceiptData | null
  onClose: () => void
  allowResendEmail?: boolean
}

export function ReceiptModal({ record, onClose, allowResendEmail = false }: ReceiptModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  const [emailStatus, setEmailStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [emailFeedback, setEmailFeedback] = useState("")

  // Sync native <dialog> modal state via showModal() / close()
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    setEmailStatus("idle")
    setEmailFeedback("")

    if (record) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [record])

  // Native close event & Safari fallback for closedby="any" light-dismiss
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      dialog.returnValue = ""
      onClose()
    }

    dialog.addEventListener("close", handleClose)

    let cleanupLightDismiss: (() => void) | undefined
    if (typeof HTMLDialogElement !== "undefined" && !("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect()
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        )
      }
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e)
      }
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close()
        }
      }
      dialog.addEventListener("pointerdown", onPointerDown)
      dialog.addEventListener("pointerup", onPointerUp)
      cleanupLightDismiss = () => {
        dialog.removeEventListener("pointerdown", onPointerDown)
        dialog.removeEventListener("pointerup", onPointerUp)
      }
    }

    return () => {
      dialog.removeEventListener("close", handleClose)
      cleanupLightDismiss?.()
    }
  }, [onClose])

  const handleOpenPrintView = () => {
    if (!record) return
    window.open(`/receipt/${encodeURIComponent(record.reference)}?print=1`, "_blank", "noopener,noreferrer")
  }

  const handleResendEmail = async () => {
    if (!record || emailStatus === "sending") return
    setEmailStatus("sending")
    setEmailFeedback("")

    try {
      const res = await fetch("/api/admin/payments/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: record.reference }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Failed to send receipt email.")
      }
      setEmailStatus("sent")
      setEmailFeedback(data.message || `Official receipt emailed to ${record.email}`)
    } catch (err: any) {
      setEmailStatus("error")
      setEmailFeedback(err.message || "Could not send email. Check RESEND_API_KEY and verified sender domain.")
    }
  }

  const officialNo = record ? formatOfficialReceiptNo(record) : ""

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as any)}
      className="m-auto w-[calc(100%-1.5rem)] max-w-[880px] max-h-[92vh] rounded-lg border border-[#cbd5e1] bg-[#f8fbfc] p-0 text-[#0B213F] shadow-2xl open:flex open:flex-col"
    >
      {record && (
        <>
          {/* Sticky Top Modal Toolbar */}
          <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 bg-white border-b border-[#e2e8f0] px-5 py-3.5">
            <div>
              <h1 id={titleId} className="text-base font-semibold text-[#0B213F]">
                Official Fee Receipt · {officialNo}
              </h1>
              <p className="text-xs text-[#64748b]">
                Student: {record.name} ({record.email})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {allowResendEmail && record.status === "success" && (
                <button
                  type="button"
                  disabled={emailStatus === "sending"}
                  onClick={handleResendEmail}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-[#cbd5e1] bg-white hover:bg-[#f8fbfc] text-xs font-medium text-[#0B213F] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <MaterialIcon name="mail" className="text-base text-[#009698]" />
                  <span>{emailStatus === "sending" ? "Sending..." : "Email Receipt"}</span>
                </button>
              )}

              <button
                type="button"
                autoFocus
                onClick={handleOpenPrintView}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#009698] hover:bg-[#0B213F] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                <MaterialIcon name="print" className="text-base" />
                <span>Print / Save PDF</span>
              </button>

              <form method="dialog">
                <button
                  type="submit"
                  aria-label="Close receipt dialog"
                  className="inline-flex items-center justify-center w-8 h-8 rounded border border-transparent hover:border-[#cbd5e1] hover:bg-[#f8fbfc] text-[#475569] hover:text-[#0B213F] transition-colors cursor-pointer"
                >
                  <MaterialIcon name="close" className="text-lg" />
                </button>
              </form>
            </div>
          </div>

          {/* Email Dispatch Feedback Banner */}
          {emailFeedback && (
            <div
              role="status"
              aria-live="polite"
              className={`px-5 py-2.5 text-xs font-medium border-b flex items-center gap-2 ${
                emailStatus === "sent"
                  ? "bg-teal-50 border-teal-200 text-[#007678]"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              <MaterialIcon
                name={emailStatus === "sent" ? "check_circle" : "error_outline"}
                className="text-base shrink-0"
              />
              <span>{emailFeedback}</span>
            </div>
          )}

          {/* Scrollable A4 Sheet Preview */}
          <div className="overflow-y-auto p-4 sm:p-6">
            <OfficialFeeReceipt record={record} />
          </div>
        </>
      )}
    </dialog>
  )
}
