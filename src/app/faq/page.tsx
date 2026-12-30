"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { KinfieldNavbar } from "@/components/navigation/kinfield-navbar"
import { KinfieldFooter } from "@/components/navigation/kinfield-footer"
import { KinfieldButton } from "@/components/base/buttons/kinfield-button"
import { ScrollReveal } from "@/components/marketing/scroll-reveal"
import { MaterialIcon } from "@/components/base/icon/material-icon"
import { usePublicSettings } from "@/hooks/use-public-settings"

export default function FAQPage() {
  const router = useRouter()
  const { cohortName, courseStartDate, coursePrice } = usePublicSettings()
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const faqData = [
    {
      q: "What is this programme about?",
      a: "This is a 6-week live online training programme designed to equip you with practical medical VA skills, hands-on learning, and a strong portfolio foundation. It is a training-first programme and does not include agency placement.",
    },
    {
      q: "Who is this course for?",
      a: "This course is open to anyone interested in breaking into the healthcare virtual assistance space, including medical and nursing students, recent graduates, working professionals looking to pivot into remote healthcare work, and anyone ready to build a marketable skill set in the medical industry.",
    },
    {
      q: "Do I need a medical background to enrol?",
      a: "No. A medical background is helpful but not required. What matters most is your willingness to learn, show up consistently, and commit to the 6 weeks. The programme is structured to take you from foundational knowledge to job-ready skills.",
    },
    {
      q: "How long is the course and when are classes held?",
      a: `The course runs for 6 weeks, with ${cohortName} starting in ${courseStartDate}. Live interactive Zoom sessions are held every Saturday and Sunday from 7:00 PM to 8:00 PM (EAT). Full session recordings are provided if you miss a class.`,
    },
    {
      q: "Which platform and software will we train on?",
      a: "Sessions take place live via Zoom. Hands-on practical assignments are performed across leading US cloud EMR platforms, CoverMyMeds for electronic prior authorizations, and Availity for insurance verification, billing, and coding.",
    },
    {
      q: "What will I walk away with upon graduation?",
      a: "Upon successful completion you will receive a verified Certificate of Completion and a finished career portfolio containing verified clinical work samples ready to attach to your proposals and bids on freelancer platforms such as Upwork and LinkedIn.",
    },
    {
      q: "How much does the course cost and how do I pay?",
      a: `The full 6-week course tuition is KES ${coursePrice.toLocaleString()}. Payment is completed securely via Paystack supporting instant M-Pesa or debit/credit card payments. Installment plans are available upon request.`,
    },
    {
      q: "Will there be assessments and feedback?",
      a: "Yes. Every module features hands-on exercises (e.g. drafting clinical SOAP notes, verifying insurance benefits, prior auth forms) that are reviewed with direct feedback from instructor Purity.",
    },
    {
      q: "Will there be a community or WhatsApp group?",
      a: `Yes. All enrolled students receive an immediate redirect and email invitation to join our official ${cohortName} WhatsApp community where study materials, reminders, and Zoom links are shared.`,
    },
    {
      q: "Can I join classes on my mobile phone?",
      a: "Yes. You can participate via smartphone, tablet, laptop, or desktop. A laptop or computer is recommended for completing EHR software assignments.",
    },
    {
      q: "Does completing this course guarantee me a job?",
      a: "No. MedAssist Academy provides career-focused training and verified portfolio preparation rather than agency placement or guaranteed hiring. We give you the authentic skills and work samples required to succeed in your job search.",
    },
  ]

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
                <span>Help Center & FAQ</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#0B213F] max-w-4xl leading-[1.15]">
                Frequently Asked Questions
              </h1>
              <p className="text-base sm:text-lg text-gray-600 max-w-2xl mt-6 leading-relaxed">
                Find answers to common questions about our 6-week curriculum, cohort schedules, tuition, certification, and remote career outcomes.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* Kinfield Help Center Split Layout with Vertical Tie-Line */}
        <section className="py-16 md:py-24 px-6 border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-start">
                {/* Left Column: Context & Support Card with vertical border on desktop */}
                <div className="lg:col-span-5 lg:pr-12 pb-10 lg:pb-0 lg:border-r border-[#ebf2f5] space-y-8">
                  <div className="p-8 rounded-lg bg-[#f8fbfc] border border-[#ebf2f5] space-y-6">
                    <div>
                      <h3 className="text-xl font-medium text-[#0B213F]">Have a specific question?</h3>
                      <p className="text-base text-gray-600 mt-2 leading-relaxed">
                        Our admissions team and instructor Purity are available on WhatsApp and email to walk you through curriculum details or payment plans.
                      </p>
                    </div>

                    <div className="pt-6 border-t border-[#ebf2f5] space-y-3">
                      <div className="flex items-center gap-3 text-sm">
                        <MaterialIcon name="mail" className="text-lg text-[#009698]" />
                        <a href="mailto:info@medassistva.co.ke" className="font-medium text-[#0B213F] hover:text-[#009698] transition">
                          info@medassistva.co.ke
                        </a>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <MaterialIcon name="call" className="text-lg text-[#009698]" />
                        <a href="tel:0143869393" className="font-medium text-[#0B213F] hover:text-[#009698] transition">
                          0143869393
                        </a>
                      </div>
                    </div>

                    <div className="pt-2">
                      <KinfieldButton
                        label="Contact Admissions"
                        href="/contact"
                        variant="primary"
                        size="md"
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column: Clean Accordion Rows with + / − icon on Left (Screenshot 5) */}
                <div className="lg:col-span-7 lg:pl-12 divide-y divide-[#ebf2f5]">
                  {faqData.map((item, idx) => {
                    const isOpen = openFaq === idx
                    return (
                      <div key={idx} className="py-4">
                        <button
                          className="w-full text-left flex items-start gap-4 py-2 group focus:outline-none"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                        >
                          <span
                            className="text-lg font-light text-gray-500 group-hover:text-[#009698] transition-transform duration-200 mt-0.5 shrink-0"
                            aria-hidden="true"
                          >
                            {isOpen ? "−" : "+"}
                          </span>
                          <span className="text-base font-medium text-[#0B213F] group-hover:text-[#009698] transition-colors">
                            {item.q}
                          </span>
                        </button>
                        <div
                          className={`overflow-hidden transition-all duration-300 ease-in-out pl-8 ${
                            isOpen ? "max-h-96 opacity-100 pt-2 pb-2" : "max-h-0 opacity-0"
                          }`}
                        >
                          <p className="text-base text-gray-600 leading-relaxed">
                            {item.a}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="bg-[#0B213F] text-white py-16 md:py-24 px-6 text-center">
          <ScrollReveal>
            <div className="max-w-2xl mx-auto space-y-5">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium">Ready to enroll?</h2>
              <p className="text-gray-300 text-base">
                Secure your spot for {cohortName} starting in {courseStartDate}.
              </p>
              <div className="pt-2">
                <KinfieldButton
                  label="Go to Enrollment Checkout"
                  onClick={() => router.push("/checkout")}
                  variant="white"
                  size="lg"
                  icon="arrow_forward"
                  className="font-medium text-[#0B213F]"
                />
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <KinfieldFooter />
    </div>
  )
}
