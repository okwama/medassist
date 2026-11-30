"use client"

import { useRouter } from "next/navigation"
import Image from "next/image"
import { KinfieldNavbar } from "@/components/navigation/kinfield-navbar"
import { KinfieldFooter } from "@/components/navigation/kinfield-footer"
import { KinfieldButton } from "@/components/base/buttons/kinfield-button"
import { ScrollReveal } from "@/components/marketing/scroll-reveal"
import { CourseDescriptions } from "@/components/marketing/course-descriptions"
import { CourseIntroVideo } from "@/components/marketing/course-intro-video"
import { MaterialIcon } from "@/components/base/icon/material-icon"

export default function ProgramsPage() {
  const router = useRouter()

  return (
    <div className="font-sans antialiased text-[#0B213F] bg-white min-h-screen flex flex-col">
      <KinfieldNavbar onEnrollClick={() => router.push("/checkout")} />

      <main className="flex-grow">
        {/* Page Editorial Header */}
        <section className="py-16 md:py-24 px-6 bg-[#f8fbfc] border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="flex items-center gap-2 mb-4 text-sm font-normal text-[#0B213F]">
                <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                <span>Academic Programs & Curriculum</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#0B213F] max-w-4xl leading-[1.15]">
                6-Week Certified Medical Virtual Assistant Program
              </h1>
              <p className="text-base sm:text-lg text-gray-600 max-w-2xl mt-6 leading-relaxed">
                An intensive, practical online curriculum designed to teach you clinical documentation, US health insurance verification, EHR navigation, and prior authorizations.
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* 60-Second Video Walkthrough Section */}
        <section className="py-16 md:py-24 px-6 max-w-[1100px] mx-auto border-b border-[#ebf2f5]">
          <ScrollReveal>
            <CourseIntroVideo
              title="Meet Instructor Purity: 60-Second Programme Overview"
              duration="1:05 min"
              instructorName="Purity"
            />
          </ScrollReveal>
        </section>

        {/* Interactive 6-Week Curriculum Modules */}
        <section className="py-16 md:py-24 px-6 max-w-[1240px] mx-auto border-b border-[#ebf2f5]" id="curriculum">
          <ScrollReveal>
            <CourseDescriptions />
          </ScrollReveal>
        </section>

        {/* What You Gain: 3-Pillar Kinfield Grid */}
        <section className="py-16 md:py-24 px-6 bg-[#f8fbfc] border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="text-center max-w-2xl mx-auto mb-16">
                <div className="inline-flex items-center gap-2 mb-3 text-sm font-normal text-[#0B213F]">
                  <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                  <span>Program Outcomes</span>
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#0B213F]">
                  What You Walk Away With
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <ScrollReveal delayMs={50}>
                <div className="h-full bg-white p-8 border border-[#ebf2f5] flex flex-col justify-between transition-shadow">
                  <div>
                    <div className="w-12 h-12 rounded-lg bg-[#009698]/10 flex items-center justify-center mb-6">
                      <MaterialIcon name="school" className="text-2xl text-[#009698]" />
                    </div>
                    <h3 className="text-xl font-medium text-[#0B213F] mb-3">Verified HVA Credential</h3>
                    <p className="text-base text-gray-600 leading-relaxed">
                      Earn an industry-recognized certificate validating your compliance with HIPAA standards, US medical billing rules, and EHR documentation.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#ebf2f5] text-sm font-medium text-[#009698]">
                    Globally Recognized
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delayMs={100}>
                <div className="h-full bg-white p-8 border border-[#ebf2f5] flex flex-col justify-between transition-shadow">
                  <div>
                    <div className="w-12 h-12 rounded-lg bg-[#009698]/10 flex items-center justify-center mb-6">
                      <MaterialIcon name="devices" className="text-2xl text-[#009698]" />
                    </div>
                    <h3 className="text-xl font-medium text-[#0B213F] mb-3">Real EHR Sandbox Skills</h3>
                    <p className="text-base text-gray-600 leading-relaxed">
                      Perform realistic patient registrations, scheduling across US timezones, and prior authorizations directly in DrChrono and CoverMyMeds.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#ebf2f5] text-sm font-medium text-[#009698]">
                    Hands-on Labs
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delayMs={150}>
                <div className="h-full bg-white p-8 border border-[#ebf2f5] flex flex-col justify-between transition-shadow">
                  <div>
                    <div className="w-12 h-12 rounded-lg bg-[#009698]/10 flex items-center justify-center mb-6">
                      <MaterialIcon name="folder_shared" className="text-2xl text-[#009698]" />
                    </div>
                    <h3 className="text-xl font-medium text-[#0B213F] mb-3">Published Client Portfolio</h3>
                    <p className="text-base text-gray-600 leading-relaxed">
                      Assemble 5 verified clinical documentation and insurance verification work samples ready to attach to your Upwork proposals and client bids.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#ebf2f5] text-sm font-medium text-[#009698]">
                    5 Real Work Samples
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Certificate Display */}
        <section className="py-16 md:py-24 px-6 max-w-[1000px] mx-auto text-center border-b border-[#ebf2f5]">
          <ScrollReveal>
            <h3 className="text-2xl sm:text-3xl font-medium text-[#0B213F] mb-3">Professional Graduation Certificate</h3>
            <p className="text-gray-600 text-base max-w-xl mx-auto mb-10">
              A tangible credential issued upon completing live cohort requirements and assignment evaluations.
            </p>
            <div className="relative mx-auto w-full max-w-[640px] aspect-[4/3] rounded-lg overflow-hidden border-8 border-[#ebf2f5]">
              <Image
                src="https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=800&q=80"
                alt="MedAssist Certificate of Completion"
                fill
                className="object-cover"
              />
            </div>
          </ScrollReveal>
        </section>

        {/* Bottom CTA Banner with KinfieldButton */}
        <section className="bg-[#0B213F] text-white py-16 md:py-24 px-6 text-center">
          <ScrollReveal>
            <div className="max-w-2xl mx-auto space-y-5">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium">Invest in your healthcare career today</h2>
              <p className="text-gray-300 text-base">
                KES 8,000 for the full 6-week intensive cohort. Includes live Zoom sessions, recordings, and direct mentorship.
              </p>
              <div className="pt-2">
                <KinfieldButton
                  label="Enroll in Cohort 1 Now"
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
