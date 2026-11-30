"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

interface TestimonialItem {
  id?: number
  name: string
  cohort: string
  role: string
  rating: number
  review: string
  avatar_url?: string
}

const defaultTestimonials: TestimonialItem[] = [
  {
    name: "Dr. Mercy K.",
    cohort: "Cohort 1",
    role: "Clinical Director · Telehealth Partner",
    rating: 5,
    review: "Purity’s curriculum directly mirrors what US doctors need every single day. Her graduates arrive knowing how to navigate EHRs, verify insurance deductibles, and format SOAP notes without needing weeks of hand-holding.",
  },
  {
    name: "Kevin Ochieng",
    cohort: "Cohort 1",
    role: "Graduate · Remote Medical VA",
    rating: 5,
    review: "I had zero background in US billing before this course. The hands-on practice with DrChrono and CoverMyMeds gave me the exact portfolio samples I needed to win my first contract on Upwork within 3 weeks of finishing.",
  },
  {
    name: "Faith Mwangi",
    cohort: "Cohort 1",
    role: "Registered Nurse · Healthcare VA",
    rating: 5,
    review: "The live interactive sessions with Purity are unmatched. She doesn't just show slides; we practiced real phone verification scenarios and clinical scribing. The WhatsApp community support is active and encouraging.",
  },
  {
    name: "Brenda Chebet",
    cohort: "Cohort 1",
    role: "Graduate · Patient Care Coordinator",
    rating: 5,
    review: "The prior authorization and VOB modules alone are worth ten times the course fee. Learning how to prevent claim denials made me stand out from dozens of applicants in my clinic interview.",
  },
]

export function TestimonialsSection() {
  const [items, setItems] = useState<TestimonialItem[]>(defaultTestimonials)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetch("/api/feedback")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.testimonials) && data.testimonials.length > 0) {
          // Merge API approved reviews with defaults
          setItems([...data.testimonials, ...defaultTestimonials])
        }
      })
      .catch((err) => {
        console.error("Failed to fetch reviews:", err)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [])

  return (
    <section id="testimonials" className="py-20 px-6 bg-[#f8f9fa] border-t border-b border-gray-200">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="max-w-2xl">
            <span className="text-[#00A3A3] bg-[#e6f6f6] font-semibold text-xs tracking-wider uppercase px-3 py-1 rounded-full">
              Student Reviews & Social Proof
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-3 mb-2">
              Loved by Students. Trusted by Healthcare Providers.
            </h2>
            <p className="text-gray-600 text-sm md:text-base">
              Real feedback from healthcare workers and career switchers who transformed their skills with MedAssist Academy.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/feedback"
              className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 text-xs md:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-2xs transition-colors"
            >
              <span>✍️</span> Submit Student Review
            </Link>
          </div>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.slice(0, 4).map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                {/* 5-Star Indicator */}
                <div className="flex items-center gap-1 text-amber-400 text-lg mb-3">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-gray-700 text-xs md:text-sm leading-relaxed mb-6 italic">
                  "{item.review}"
                </p>
              </div>

              {/* Student Bio */}
              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <div className="size-10 rounded-full bg-[#e6f6f6] text-[#00A3A3] font-bold flex items-center justify-center text-sm shrink-0">
                  {item.name.charAt(0)}
                </div>
                <div className="overflow-hidden">
                  <h4 className="text-xs md:text-sm font-bold text-gray-900 truncate">
                    {item.name}
                  </h4>
                  <p className="text-[11px] text-gray-500 truncate">
                    {item.role}
                  </p>
                  <span className="inline-block text-[10px] font-semibold text-[#008282] bg-[#e6f6f6] px-1.5 py-0.5 rounded mt-0.5">
                    {item.cohort}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Guarantee Banner */}
        <div className="mt-12 bg-white rounded-2xl p-6 md:p-8 border border-[#00A3A3]/30 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="size-12 rounded-xl bg-[#00A3A3] text-white flex items-center justify-center text-2xl shrink-0">
              🎓
            </div>
            <div>
              <h4 className="text-base font-bold text-gray-900">
                Ready to become our next success story?
              </h4>
              <p className="text-xs md:text-sm text-gray-600 mt-0.5">
                Join our next live cohort. Learn live on Zoom, build real portfolio pieces, and connect directly with instructors.
              </p>
            </div>
          </div>
          <Link
            href="/checkout"
            className="shrink-0 bg-[#00A3A3] hover:bg-[#008282] text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md transition-all"
          >
            Enroll in Next Cohort →
          </Link>
        </div>
      </div>
    </section>
  )
}
