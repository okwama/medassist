"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { KinfieldNavbar } from "@/components/navigation/kinfield-navbar"
import { KinfieldFooter } from "@/components/navigation/kinfield-footer"
import { KinfieldButton } from "@/components/base/buttons/kinfield-button"
import { ScrollReveal } from "@/components/marketing/scroll-reveal"
import { MaterialIcon } from "@/components/base/icon/material-icon"
import { usePublicSettings } from "@/hooks/use-public-settings"

export default function AboutPage() {
  const router = useRouter()
  const { cohortName, courseStartDate } = usePublicSettings()

  return (
    <div className="font-sans antialiased text-[#0B213F] bg-white min-h-screen flex flex-col">
      <KinfieldNavbar onEnrollClick={() => router.push("/checkout")} />

      <main className="flex-grow">
        {/* Editorial Page Header */}
        <section className="py-16 md:py-24 px-6 bg-[#f8fbfc] border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="flex items-center gap-2 mb-4 text-sm font-normal text-[#0B213F]">
                <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                <span>About MedAssist Academy</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#0B213F] max-w-4xl leading-[1.15]">
                Empowering healthcare talent for the global remote economy.
              </h1>
              <p className="text-base sm:text-lg text-gray-600 max-w-2xl mt-6 leading-relaxed">
                We bridge ambitious healthcare professionals and aspiring administrators across Africa to world-class clinical support roles with US and international practices.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* Mission & Vision 2-Column Split */}
        <section className="py-16 md:py-24 px-6 max-w-[1240px] mx-auto border-b border-[#ebf2f5]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-stretch">
            <ScrollReveal delayMs={50}>
              <div className="h-full p-8 sm:p-10 bg-white border border-[#ebf2f5] flex flex-col justify-between transition-shadow">
                <div>
                  <div className="w-12 h-12 rounded-lg bg-[#009698]/10 flex items-center justify-center mb-6">
                    <MaterialIcon name="track_changes" className="text-2xl text-[#009698]" />
                  </div>
                  <h3 className="text-2xl font-medium text-[#0B213F] mb-4">Our Mission</h3>
                  <p className="text-gray-600 leading-relaxed text-base">
                    To equip African healthcare administrators and aspiring virtual assistants with verifiable clinical workflows, EHR software proficiency, and HIPAA standards, creating dignified and sustainable remote careers.
                  </p>
                </div>
                <div className="mt-8 pt-6 border-t border-[#ebf2f5] text-sm font-medium text-[#009698]">
                  Practical Training First
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={100}>
              <div className="h-full p-8 sm:p-10 bg-white border border-[#ebf2f5] flex flex-col justify-between transition-shadow">
                <div>
                  <div className="w-12 h-12 rounded-lg bg-[#009698]/10 flex items-center justify-center mb-6">
                    <MaterialIcon name="visibility" className="text-2xl text-[#009698]" />
                  </div>
                  <h3 className="text-2xl font-medium text-[#0B213F] mb-4">Our Vision</h3>
                  <p className="text-gray-600 leading-relaxed text-base">
                    To become the leading institution across the continent recognized by US healthcare clinics, telehealth networks, and medical practices as the premier talent benchmark for certified virtual care support.
                  </p>
                </div>
                <div className="mt-8 pt-6 border-t border-[#ebf2f5] text-sm font-medium text-[#009698]">
                  Global Impact
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Principles / Values (Kinfield Layout) */}
        <section className="py-16 md:py-24 px-6 bg-[#f8fbfc] border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="flex items-center gap-2 mb-4 text-sm font-normal text-[#0B213F]">
                <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                <span>Our Core Principles</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#0B213F] mb-12 max-w-2xl">
                Principles that guide our curriculum, simulations, and community.
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  id: "01",
                  title: "Real Practice, Not Just Theory",
                  desc: "Students do not just watch lectures. Every module includes realistic patient documentation and live software assignments.",
                },
                {
                  id: "02",
                  title: "Direct Instructor Feedback",
                  desc: "Every assignment is reviewed with actionable guidance from instructor Purity, ensuring you fix errors before meeting clients.",
                },
                {
                  id: "03",
                  title: "HIPAA & Clinical Compliance",
                  desc: "Patient confidentiality and US regulatory standards are woven into all 6 weeks of training from day one.",
                },
                {
                  id: "04",
                  title: "Beginner Friendly Structure",
                  desc: "No prior medical degree required. We guide you step by step from foundational definitions to advanced billing.",
                },
                {
                  id: "05",
                  title: "Portfolio-Driven Graduation",
                  desc: "You leave with a verified clinical portfolio proving your capabilities to international recruiters across freelancer platforms.",
                },
                {
                  id: "06",
                  title: "Lifelong Alumni Network",
                  desc: "Graduates remain connected through the MedAssist alumni network for peer reviews, job leads, and contract negotiation advice.",
                },
              ].map((item, idx) => (
                <ScrollReveal key={item.id} delayMs={idx * 50}>
                  <div className="h-full bg-white p-6 border border-[#ebf2f5] shadow-2xs transition-shadow">
                    <span className="text-sm font-medium text-[#009698]">{item.id}</span>
                    <h4 className="text-lg font-medium text-[#0B213F] mt-2 mb-2">{item.title}</h4>
                    <p className="text-base text-gray-600 leading-relaxed">{item.desc}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Instructors Section */}
        <section className="py-16 md:py-24 px-6 max-w-[1240px] mx-auto border-b border-[#ebf2f5]">
          <ScrollReveal>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <div className="inline-flex items-center gap-2 mb-3 text-sm font-normal text-[#0B213F]">
                <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                <span>Faculty & Mentorship</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#0B213F]">
                Meet Your Lead Instructors
              </h2>
              <p className="text-gray-600 mt-2 text-base">
                Learn directly from professionals who manage daily US healthcare operations and have successfully built international remote careers.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-[960px] mx-auto">
            {/* Lead Instructor Purity */}
            <ScrollReveal delayMs={50}>
              <div className="bg-white overflow-hidden border border-[#ebf2f5] flex flex-col transition-shadow">
                <div className="h-[320px] bg-gray-100 relative">
                  <Image
                    src="/purity.jpeg"
                    alt="Purity Nywamweya"
                    fill
                    className="object-cover"
                    style={{ objectPosition: "center 12%" }}
                  />
                </div>
                <div className="p-8 flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="text-2xl font-medium text-[#0B213F]">Purity Nywamweya</h3>
                    <p className="text-sm font-medium text-[#009698] mt-1 mb-4">
                      Founder & Lead Clinical Trainer
                    </p>
                    <p className="text-base text-gray-600 leading-relaxed">
                      With extensive expertise in US medical documentation, EMR implementations, and revenue cycle management, Purity created MedAssist Academy to offer structured, high-intensity training that directly matches what US clinics require.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#ebf2f5] text-sm text-gray-400">
                    Live cohort leader & 1-on-1 portfolio evaluator
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Graduate Mentor Nicole */}
            <ScrollReveal delayMs={100}>
              <div className="bg-white overflow-hidden border border-[#ebf2f5] flex flex-col transition-shadow">
                <div className="h-[320px] bg-[#f8fbfc] border-b border-[#ebf2f5] relative">
                  <Image
                    src="/—Pngtree—user avatar placeholder.png"
                    alt="Nicole Wafula"
                    fill
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="object-contain p-8"
                  />
                </div>
                <div className="p-8 flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="text-2xl font-medium text-[#0B213F]">Nicole Wafula</h3>
                    <p className="text-sm font-medium text-[#009698] mt-1 mb-4">
                      Alumni Mentor & Active MedVA
                    </p>
                    <p className="text-base text-gray-600 leading-relaxed">
                      A graduate of MedAssist who now provides daily remote administrative support to US healthcare providers. Nicole supports new students during weekend sandbox labs and shares practical tips on client interviews.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#ebf2f5] text-sm text-gray-400">
                    Guest mentor & sandbox assistant
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="bg-[#0B213F] text-white py-16 md:py-24 px-6 text-center">
          <ScrollReveal>
            <div className="max-w-2xl mx-auto space-y-5">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium">Ready to learn with instructor Purity?</h2>
              <p className="text-gray-300 text-base">
                {cohortName} starting in {courseStartDate}. Live interactive Zoom sessions held every Saturday and Sunday.
              </p>
              <div className="pt-2">
                <KinfieldButton
                  label="Reserve Your Spot Now"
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
