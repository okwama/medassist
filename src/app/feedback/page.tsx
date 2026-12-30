"use client"

import { useState } from "react"
import Link from "next/link"
import { KinfieldNavbar } from "@/components/navigation/kinfield-navbar"
import { KinfieldFooter } from "@/components/navigation/kinfield-footer"
import { MaterialIcon } from "@/components/base/icon/material-icon"

export default function StudentFeedbackPage() {
  const [name, setName] = useState("")
  const [cohort, setCohort] = useState("Cohort 2")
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
          role: role || "MedAssist Student",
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
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans text-[#0B213F]">
      <KinfieldNavbar />

      {/* Main Container */}
      <main className="max-w-xl w-full mx-auto p-6 py-14 flex-grow">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sm:p-10">
          {!submitted ? (
            <>
              <div className="text-center mb-8">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#009698] bg-[#e6f6f6] px-3.5 py-1.5 rounded-full">
                  Student Voice
                </span>
                <h1 className="text-2xl md:text-3xl font-bold text-[#0B213F] mt-4">
                  Share Your Experience
                </h1>
                <p className="text-sm text-gray-600 mt-2">
                  Your feedback helps prospective students understand what it is really like learning with Purity and MedAssist Academy.
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Your Full Name *
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sarah Wambui"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#009698]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cohort" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                      Cohort *
                    </label>
                    <select
                      id="cohort"
                      value={cohort}
                      onChange={(e) => setCohort(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#009698] bg-white"
                    >
                      <option value="Cohort 1">Cohort 1 (2026)</option>
                      <option value="Cohort 2">Cohort 2 (April 2027)</option>
                      <option value="Private Mentorship">Private Mentorship</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="role" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                      Current Title or Background
                    </label>
                    <input
                      id="role"
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Registered Nurse / US Medical VA"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#009698]"
                    />
                  </div>
                </div>

                {/* Star Rating */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                    Overall Programme Rating *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`text-2xl transition-transform hover:scale-110 focus:outline-none ${
                          star <= rating ? "text-[#D4AF37]" : "text-gray-300"
                        }`}
                        aria-label={`Rate ${star} stars`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="text-xs font-semibold text-gray-500 ml-2">
                      {rating} out of 5 stars
                    </span>
                  </div>
                </div>

                {/* Review Text */}
                <div>
                  <label htmlFor="review" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                    Your Review & Experience *
                  </label>
                  <textarea
                    id="review"
                    required
                    rows={4}
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Tell us about the live sessions, the hands-on software practice (EMR platforms, CoverMyMeds), Purity's mentorship, and how the course prepared you for global remote work..."
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-[#009698] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn w-full py-3 text-sm font-semibold text-white shadow-sm"
                >
                  {isSubmitting ? "Submitting Your Review..." : "Submit Student Review"}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-[#e6f6f6] rounded-full flex items-center justify-center mx-auto mb-4">
                <MaterialIcon name="check" className="text-3xl text-[#009698]" />
              </div>
              <h2 className="text-2xl font-bold text-[#0B213F] mb-2">
                Thank You for Your Review!
              </h2>
              <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">
                Your feedback has been received and will be reviewed to appear in the student testimonials section. Thank you for contributing to our alumni community!
              </p>
              <Link href="/" className="btn px-6 py-2.5 text-sm font-semibold text-white">
                Back to MedAssist Academy
              </Link>
            </div>
          )}
        </div>
      </main>

      <KinfieldFooter />
    </div>
  )
}
