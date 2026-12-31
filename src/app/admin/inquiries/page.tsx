"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { RefreshCw01, Mail01, AlertCircle, CheckCircle } from "@untitledui/icons"
import { AdminShell } from "@/components/admin/admin-shell"
import { Button } from "@/components/base/buttons/button"
import { Badge } from "@/components/base/badges/badges"

interface ContactInquiry {
  id: number
  name: string
  email: string
  message: string
  status: "pending" | "sent" | "failed"
  attempts: number
  last_error?: string | null
  created_at: string
  updated_at: string
}

export default function AdminInquiriesPage() {
  const router = useRouter()
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [retryingId, setRetryingId] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [feedback, setFeedback] = useState("")

  const fetchInquiries = useCallback(async () => {
    setIsLoading(true)
    setError("")
    try {
      const res = await fetch("/api/admin/inquiries", { cache: "no-store" })
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/admin")
          return
        }
        throw new Error("Failed to load contact inquiries")
      }
      const data = await res.json()
      setInquiries(data.inquiries || [])
    } catch (err: any) {
      setError(err.message || "Could not fetch contact inquiries.")
    } finally {
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => {
    fetchInquiries()
  }, [fetchInquiries])

  const handleRetryEmail = async (id: number) => {
    setRetryingId(id)
    setError("")
    setFeedback("")
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Failed to resend inquiry email.")
      }
      setFeedback(data.message || "Inquiry email sent.")
      await fetchInquiries()
    } catch (err: any) {
      setError(err.message || "Could not resend email.")
    } finally {
      setRetryingId(null)
    }
  }

  return (
    <AdminShell
      title="Contact Inquiries"
      subtitle="Messages submitted via the /contact form (saved automatically even if email fails)"
      headerActions={
        <Button
          color="secondary"
          size="sm"
          iconLeading={RefreshCw01}
          disabled={isLoading}
          onClick={fetchInquiries}
        >
          Refresh
        </Button>
      }
    >
      {error && (
        <div
          role="alert"
          className="bg-bg-error-primary border border-utility-red-200 text-utility-red-700 px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          <CheckCircle className="size-4 shrink-0 text-emerald-600" />
          <span>{feedback}</span>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-bg-primary border border-border-secondary rounded-xl p-5 animate-pulse space-y-3">
              <div className="h-4 w-48 bg-bg-tertiary rounded" />
              <div className="h-12 w-full bg-bg-tertiary rounded" />
            </div>
          ))}
        </div>
      ) : inquiries.length === 0 ? (
        <div className="bg-bg-primary border border-border-secondary rounded-xl p-14 text-center space-y-2">
          <div className="size-12 rounded-xl bg-utility-brand-50 flex items-center justify-center mx-auto">
            <Mail01 className="size-6 text-[#009698]" />
          </div>
          <p className="text-sm font-semibold text-text-primary">No contact inquiries yet</p>
          <p className="text-xs text-text-tertiary">
            Messages sent from <code className="bg-bg-secondary px-1.5 py-0.5 rounded">/contact</code> will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="bg-bg-primary border border-border-secondary rounded-xl p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-sm font-bold text-text-primary">{inq.name}</h2>
                    <Badge
                      color={inq.status === "sent" ? "success" : inq.status === "failed" ? "error" : "warning"}
                      type="pill-color"
                      size="sm"
                    >
                      {inq.status === "sent"
                        ? "Email Delivered"
                        : inq.status === "failed"
                        ? "Email Failed"
                        : "Pending"}
                    </Badge>
                  </div>
                  <p className="text-xs text-text-tertiary mt-0.5">
                    {inq.email} · {new Date(inq.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`mailto:${encodeURIComponent(inq.email)}?subject=${encodeURIComponent("Re: Your MedAssist Academy Inquiry")}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-secondary bg-bg-primary hover:bg-bg-secondary text-xs font-semibold text-text-primary transition-colors"
                  >
                    <Mail01 className="size-3.5 text-[#009698]" />
                    <span>Reply</span>
                  </a>
                  {inq.status !== "sent" && (
                    <Button
                      size="xs"
                      color="primary"
                      disabled={retryingId === inq.id}
                      onClick={() => handleRetryEmail(inq.id)}
                    >
                      {retryingId === inq.id ? "Sending..." : "Retry Email"}
                    </Button>
                  )}
                </div>
              </div>

              <div className="bg-bg-secondary border border-border-secondary rounded-lg p-4 text-sm text-text-primary whitespace-pre-wrap leading-relaxed">
                {inq.message}
              </div>

              {inq.last_error && inq.status === "failed" && (
                <p className="text-xs text-red-600">Last delivery error: {inq.last_error}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  )
}
