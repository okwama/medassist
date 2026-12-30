"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { KinfieldNavbar } from "@/components/navigation/kinfield-navbar"
import { KinfieldFooter } from "@/components/navigation/kinfield-footer"
import { KinfieldButton } from "@/components/base/buttons/kinfield-button"
import { ScrollReveal } from "@/components/marketing/scroll-reveal"
import { MaterialIcon } from "@/components/base/icon/material-icon"
import { usePublicSettings } from "@/hooks/use-public-settings"

export default function ContactPage() {
  const router = useRouter()
  const { cohortName, courseStartDate, coursePrice } = usePublicSettings()
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", message: "" })
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle")
  const [feedbackMsg, setFeedbackMsg] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email || !formData.message) {
      setStatus("error")
      setFeedbackMsg("Please fill in your name, email, and message.")
      return
    }

    setStatus("submitting")
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error("Unable to send inquiry. Please try again.")

      setStatus("success")
      setFeedbackMsg("Thank you! Your message has been sent. Our team will contact you shortly.")
      setFormData({ name: "", email: "", phone: "", message: "" })
    } catch (err: any) {
      setStatus("error")
      setFeedbackMsg(err.message || "Failed to submit inquiry.")
    }
  }

  return (
    <div className="font-sans antialiased text-[#0B213F] bg-white min-h-screen flex flex-col">
      <KinfieldNavbar onEnrollClick={() => router.push("/checkout")} />

      <main className="flex-grow">
        {/* Editorial Header */}
        <section className="py-16 md:py-24 px-6 bg-[#f8fbfc] border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="flex items-center gap-2 mb-4 text-sm font-normal text-[#0B213F]">
                <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                <span>Get in Touch</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#0B213F] max-w-4xl leading-[1.15]">
                Contact MedAssist Academy
              </h1>
              <p className="text-base sm:text-lg text-gray-600 max-w-2xl mt-6 leading-relaxed">
                Have questions regarding admissions, installment options, or curriculum prerequisites? Reach out to our team directly.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* 2-Column Contact Section with Tie-Line */}
        <section className="py-16 md:py-24 px-6 border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                {/* Left: Contact Info & Details */}
                <div className="lg:col-span-5 space-y-8">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-medium text-[#0B213F]">
                      We are here to support your career journey.
                    </h2>
                    <p className="text-gray-600 mt-4 leading-relaxed text-base">
                      Whether you are planning your enrollment for {cohortName} or seeking advice on healthcare virtual assistant careers, our team is ready to assist.
                    </p>
                  </div>

                  <div className="space-y-6 pt-6 border-t border-[#ebf2f5]">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded bg-[#009698]/10 flex items-center justify-center shrink-0">
                        <MaterialIcon name="mail" className="text-xl text-[#009698]" />
                      </div>
                      <div>
                        <h4 className="text-sm font-normal text-gray-500">Direct Email</h4>
                        <a href="mailto:info@medassistva.co.ke" className="text-base font-medium text-[#0B213F] hover:text-[#009698] transition">
                          info@medassistva.co.ke
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded bg-[#009698]/10 flex items-center justify-center shrink-0">
                        <MaterialIcon name="call" className="text-xl text-[#009698]" />
                      </div>
                      <div>
                        <h4 className="text-sm font-normal text-gray-500">Phone & WhatsApp</h4>
                        <a href="tel:0143869393" className="text-base font-medium text-[#0B213F] hover:text-[#009698] transition">
                          0143869393
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded bg-[#009698]/10 flex items-center justify-center shrink-0">
                        <MaterialIcon name="schedule" className="text-xl text-[#009698]" />
                      </div>
                      <div>
                        <h4 className="text-sm font-normal text-gray-500">Office Hours</h4>
                        <p className="text-sm text-gray-600">Monday – Saturday: 9:00 AM – 6:00 PM (EAT)</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 rounded-lg bg-[#f8fbfc] border border-[#ebf2f5]">
                    <h4 className="text-sm font-medium text-[#0B213F] mb-1">{cohortName} Enrollment</h4>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {cohortName} starting in {courseStartDate}. Tuition is KES {coursePrice.toLocaleString()} for the full 6 weeks.
                    </p>
                  </div>
                </div>

                {/* Right: Clean Inquiry Form */}
                <div className="lg:col-span-7 bg-white p-8 sm:p-10 border border-[#ebf2f5]">
                  <h3 className="text-2xl font-medium text-[#0B213F] mb-2">Send an Inquiry</h3>
                  <p className="text-sm text-gray-500 mb-8">Fill in your information and we will reply within 24 hours.</p>

                  {status === "success" && (
                    <div className="mb-6 p-4 rounded-lg bg-teal-50 border border-teal-200 text-[#007678] text-sm">
                      {feedbackMsg}
                    </div>
                  )}

                  {status === "error" && (
                    <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                      {feedbackMsg}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-[#0B213F] mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Jane Doe"
                        className="w-full px-4 py-3 rounded border border-[#ebf2f5] text-sm focus:outline-none focus:border-[#009698] transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-medium text-[#0B213F] mb-2">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="jane@example.com"
                          className="w-full px-4 py-3 rounded border border-[#ebf2f5] text-sm focus:outline-none focus:border-[#009698] transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#0B213F] mb-2">
                          Phone / WhatsApp Number
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="0712 345 678"
                          className="w-full px-4 py-3 rounded border border-[#ebf2f5] text-sm focus:outline-none focus:border-[#009698] transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#0B213F] mb-2">
                        Your Message / Question *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Ask about curriculum details, schedules, or payment installments..."
                        className="w-full px-4 py-3 rounded border border-[#ebf2f5] text-sm focus:outline-none focus:border-[#009698] transition-colors resize-none"
                      />
                    </div>

                    <KinfieldButton
                      type="submit"
                      disabled={status === "submitting"}
                      label={status === "submitting" ? "Sending inquiry..." : "Submit Inquiry"}
                      variant="primary"
                      size="lg"
                      className="w-full"
                    />
                  </form>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <KinfieldFooter />
    </div>
  )
}
