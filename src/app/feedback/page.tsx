"use client"

import { useState } from "react"
import Link from "next/link"
import { KinfieldNavbar } from "@/components/navigation/kinfield-navbar"
import { KinfieldFooter } from "@/components/navigation/kinfield-footer"
import { KinfieldButton } from "@/components/base/buttons/kinfield-button"
import { MaterialIcon } from "@/components/base/icon/material-icon"
import { usePublicSettings } from "@/hooks/use-public-settings"

export default function StudentFeedbackPage() {
  const { cohortName, courseStartDate } = usePublicSettings()
  const [name, setName] = useState("")
  const [cohort, setCohort] = useState("Cohort 1")
  const [role, setRole] = useState("")
  const [rating, setRating] = useState(5)
  const [review, setReview] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsSubmitting(true)

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          cohort,
          role: role || "MedAssist Graduate",
          rating,
          review,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Failed to submit review")
      }

      setSubmitted(true)
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.")
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fbfc] flex flex-col font-sans text-[#0B213F]">
      <KinfieldNavbar />

      <main className="max-w-2xl w-full mx-auto px-6 py-16 md:py-24 flex-grow">
        <div className="bg-white border border-[#ebf2f5] p-8 sm:p-10">
          {!submitted ? (
            <>
              <div className="mb-8 pb-6 border-b border-[#ebf2f5]">
                <div className="flex items-center gap-2 text-sm font-normal text-[#0B213F] mb-3">
                  <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                  <span>Student Voice</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-semibold text-[#0B213F]">
                  Share Your Experience
                </h1>
                <p className="text-base text-gray-600 mt-2 leading-relaxed">
                  Your review helps future students understand what it is like training with instructor Purity and MedAssist Academy.
                </p>
              </div>

              {error && (
                <div role="alert" className="mb-6 p-4 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="feedback-name" className="block text-sm font-medium text-[#0B213F] mb-1.5">
                    Your Full Name <span aria-hidden="true" className="text-[#009698]">*</span>
                  </label>
                  <input
                    id="feedback-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sarah Wambui"
                    className="w-full min-h-[48px] px-4 py-3 rounded border border-[#94a3b8] text-base text-[#0B213F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009698]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="feedback-cohort" className="block text-sm font-medium text-[#0B213F] mb-1.5">
                      Cohort <span aria-hidden="true" className="text-[#009698]">*</span>
                    </label>
                    <select
                      id="feedback-cohort"
                      name="cohort"
                      value={cohort}
                      onChange={(e) => setCohort(e.target.value)}
                      className="w-full min-h-[48px] px-4 py-3 rounded border border-[#94a3b8] text-base text-[#0B213F] bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009698]"
                    >
                      <option value="Cohort 1">Cohort 1 (2026)</option>
                      <option value={cohortName}>
                        {cohortName} ({courseStartDate})
                      </option>
                      <option value="Private Mentorship">Private Mentorship</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="feedback-role" className="block text-sm font-medium text-[#0B213F] mb-1.5">
                      Current Title or Background
                    </label>
                    <input
                      id="feedback-role"
                      name="role"
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Registered Nurse / US Medical VA"
                      className="w-full min-h-[48px] px-4 py-3 rounded border border-[#94a3b8] text-base text-[#0B213F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009698]"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-[#0B213F] mb-2">
                    Overall Programme Rating <span aria-hidden="true" className="text-[#009698]">*</span>
                  </span>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`text-2xl transition-transform hover:scale-110 cursor-pointer ${
                          star <= rating ? "text-[#D4AF37]" : "text-gray-300"
                        }`}
                        aria-label={`Rate ${star} stars`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="text-sm text-gray-500 ml-2">{rating} out of 5 stars</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="feedback-review" className="block text-sm font-medium text-[#0B213F] mb-1.5">
                    Your Review &amp; Experience <span aria-hidden="true" className="text-[#009698]">*</span>
                  </label>
                  <textarea
                    id="feedback-review"
                    name="review"
                    required
                    minLength={20}
                    rows={4}
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Tell us about the live sessions, the hands-on software practice (EMR platforms, CoverMyMeds), Purity's mentorship, and how the course prepared you for global remote work..."
                    className="w-full px-4 py-3 rounded border border-[#94a3b8] text-base text-[#0B213F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009698]"
                  />
                </div>

                <KinfieldButton
                  type="submit"
                  disabled={isSubmitting}
                  label={isSubmitting ? "Submitting Review..." : "Submit Student Review"}
                  variant="primary"
                  size="lg"
                  className="w-full min-h-[48px]"
                />
              </form>
            </>
          ) : (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 bg-[#f8fbfc] border border-[#ebf2f5] rounded-full flex items-center justify-center mx-auto">
                <MaterialIcon name="check" className="text-3xl text-[#009698]" />
              </div>
              <h2 className="text-2xl font-medium text-[#0B213F]">Thank You for Your Review</h2>
              <p className="text-base text-gray-600 max-w-md mx-auto leading-relaxed">
                Your feedback has been submitted for approval and will appear in our Homepage student testimonials once reviewed.
              </p>
              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center px-6 py-3 rounded bg-[#009698] hover:bg-[#0B213F] text-white text-base font-medium transition-colors"
                >
                  Back to MedAssist Academy
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <KinfieldFooter />
    </div>
  )
}
