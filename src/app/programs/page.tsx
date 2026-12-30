"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { KinfieldNavbar } from "@/components/navigation/kinfield-navbar"
import { KinfieldFooter } from "@/components/navigation/kinfield-footer"
import { KinfieldButton } from "@/components/base/buttons/kinfield-button"
import { ScrollReveal } from "@/components/marketing/scroll-reveal"
import { CourseDescriptions } from "@/components/marketing/course-descriptions"
import { MaterialIcon } from "@/components/base/icon/material-icon"
import { usePublicSettings } from "@/hooks/use-public-settings"

export default function ProgramsPage() {
  const router = useRouter()
  const { cohortName, courseStartDate, courseDuration, coursePrice } = usePublicSettings()

  const outcomes = [
    {
      num: "01",
      icon: "workspace_premium",
      title: "Verified MVA Credential",
      tag: "Globally Recognized",
      desc: "Earn an official certificate validating your proficiency in HIPAA compliance, clinical documentation, US insurance verification, and foundational medical billing.",
    },
    {
      num: "02",
      icon: "devices",
      title: "Real EHR Sandbox Skills",
      tag: "Hands-On Labs",
      desc: "Perform realistic patient registrations, multi-provider scheduling across US timezones, insurance eligibility checks, and prior authorizations in cloud-based US EMR platforms and CoverMyMeds.",
    },
    {
      num: "03",
      icon: "folder_open",
      title: "Published Client Portfolio",
      tag: "Verified Work Samples",
      desc: "Assemble verified clinical documentation and insurance verification work samples ready to attach to your proposals and bids on freelancer platforms such as Upwork and LinkedIn.",
    },
  ]

  return (
    <div className="font-sans antialiased text-[#0B213F] bg-white min-h-screen flex flex-col">
      <KinfieldNavbar onEnrollClick={() => router.push("/checkout")} />

      <main className="flex-grow">
        {/* =========================================================================
            1. EDITORIAL HEADER & 4-COLUMN ARCHITECTURAL KEY FACTS STRIP
            ========================================================================= */}
        <section className="pt-16 md:pt-24 bg-[#f8fbfc] border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto px-6 pb-14 md:pb-20">
            <ScrollReveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
                <div className="lg:col-span-8">
                  <div className="flex items-center gap-2 mb-4 text-sm font-normal text-[#0B213F]">
                    <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                    <span>Academic Programs &amp; Curriculum</span>
                  </div>
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#0B213F] leading-[1.12]">
                    6-Week Certified Medical Virtual Assistant Program
                  </h1>
                  <p className="text-base sm:text-lg text-gray-600 max-w-2xl mt-6 leading-relaxed">
                    An intensive, practical, online curriculum designed to teach you clinical documentation, US health insurance verification, EHR navigation, and prior authorizations.
                  </p>
                </div>

                <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
                  <KinfieldButton
                    label={`Enroll in ${cohortName}`}
                    onClick={() => router.push("/checkout")}
                    variant="primary"
                    size="lg"
                    icon="arrow_forward"
                    className="w-full sm:w-auto lg:w-full"
                  />
                  <a
                    href="#curriculum"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded border border-[#ebf2f5] bg-white hover:border-[#009698]/40 text-base font-medium text-[#0B213F] transition-colors w-full sm:w-auto lg:w-full"
                  >
                    <span>Explore 6-Week Syllabus</span>
                    <MaterialIcon name="arrow_downward" className="text-base text-[#009698]" />
                  </a>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* 4-Column Architectural Metadata Bar */}
          <div className="bg-white border-t border-[#ebf2f5]">
            <div className="max-w-[1240px] mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#ebf2f5]">
              <div className="py-6 lg:pr-8">
                <p className="text-xs text-gray-500">Next Intake</p>
                <p className="text-base sm:text-lg font-medium text-[#0B213F] mt-1">
                  {cohortName} · {courseStartDate}
                </p>
              </div>

              <div className="py-6 pl-4 sm:pl-6 lg:px-8 border-l border-[#ebf2f5] lg:border-l-0">
                <p className="text-xs text-gray-500">Duration &amp; Schedule</p>
                <p className="text-base sm:text-lg font-medium text-[#0B213F] mt-1">
                  {courseDuration}
                </p>
              </div>

              <div className="py-6 lg:px-8">
                <p className="text-xs text-gray-500">Delivery Mode</p>
                <p className="text-base sm:text-lg font-medium text-[#0B213F] mt-1">
                  Live Online · Zoom + HD Replay
                </p>
              </div>

              <div className="py-6 pl-4 sm:pl-6 lg:pl-8 border-l border-[#ebf2f5] lg:border-l-0">
                <p className="text-xs text-gray-500">Full Programme Tuition</p>
                <p className="text-base sm:text-lg font-semibold text-[#009698] mt-1">
                  KES {coursePrice.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. PROGRAM OVERVIEW, ELIGIBILITY & 3 ARCHITECTURAL OUTCOMES
            ========================================================================= */}
        <section className="py-16 md:py-24 px-6 bg-white border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 items-start">
                {/* Left Column: Eligibility & Format (with vertical tie-line on desktop) */}
                <div className="lg:col-span-5 lg:pr-12 lg:border-r border-[#ebf2f5] space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-normal text-[#0B213F]">
                      <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                      <span>About the Program</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-medium text-[#0B213F] leading-tight">
                      Practical training engineered for US remote healthcare teams.
                    </h2>
                    <p className="text-base text-gray-600 leading-relaxed">
                      Rather than passive slide lectures, MedAssist pairs weekend live coaching with supervised practical assignments reviewed directly by instructor Purity.
                    </p>
                  </div>

                  <div className="bg-[#f8fbfc] border border-[#ebf2f5] p-6 space-y-4">
                    <h3 className="text-base font-medium text-[#0B213F]">
                      Eligibility &amp; Study Requirements
                    </h3>
                    <ul className="space-y-3 text-sm text-gray-600">
                      <li className="flex items-start gap-2.5">
                        <MaterialIcon name="check" className="text-base text-[#009698] shrink-0 mt-0.5" />
                        <span>Open to healthcare graduates, nurses, students, and committed career switchers (no prior medical degree required).</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <MaterialIcon name="check" className="text-base text-[#009698] shrink-0 mt-0.5" />
                        <span>Saturday &amp; Sunday live Zoom sessions (7:00 PM – 8:00 PM EAT), with full recordings uploaded after every class.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <MaterialIcon name="check" className="text-base text-[#009698] shrink-0 mt-0.5" />
                        <span>A laptop or desktop computer with reliable internet is recommended for completing EMR and portal lab exercises.</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Right Column: What You Walk Away With (3 Flat Kinfield Cards) */}
                <div className="lg:col-span-7 lg:pl-12 space-y-5">
                  <div className="flex items-center gap-2 text-sm font-normal text-[#0B213F] mb-2">
                    <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                    <span>What You Walk Away With</span>
                  </div>

                  {outcomes.map((item) => (
                    <div
                      key={item.num}
                      className="p-6 sm:p-7 bg-white border border-[#ebf2f5] hover:border-[#009698]/40 transition-colors flex flex-col sm:flex-row sm:items-start gap-5"
                    >
                      <div className="w-10 h-10 rounded bg-[#f8fbfc] border border-[#ebf2f5] flex items-center justify-center shrink-0">
                        <MaterialIcon name={item.icon} className="text-xl text-[#0B213F]" />
                      </div>

                      <div className="space-y-2 flex-grow">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-xl font-medium text-[#0B213F]">{item.title}</h3>
                          <span className="text-xs font-mono text-[#009698]">
                            {item.num} · {item.tag}
                          </span>
                        </div>
                        <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* =========================================================================
            3. 6-WEEK INTERACTIVE SYLLABUS LEDGER
            ========================================================================= */}
        <section id="curriculum" className="py-16 md:py-24 px-6 bg-[#f8fbfc] border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <CourseDescriptions />
            </ScrollReveal>
          </div>
        </section>

        {/* =========================================================================
            4. TUITION, CERTIFICATION & ADMISSIONS SPLIT
            ========================================================================= */}
        <section className="py-16 md:py-24 px-6 bg-white">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                {/* Left: Assessment & Certification Standards */}
                <div className="lg:col-span-7 border border-[#ebf2f5] bg-[#f8fbfc] p-8 sm:p-10 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-normal text-[#0B213F]">
                      <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                      <span>Graduation &amp; Credentialing</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-medium text-[#0B213F] leading-snug">
                      Official Certificate of Completion &amp; 1-on-1 Portfolio Sign-Off
                    </h2>
                    <p className="text-base text-gray-600 leading-relaxed">
                      Graduates who complete the weekly practical labs and capstone evaluation receive an official MedAssist Academy Certificate of Completion alongside reviewed work samples ready to showcase on Upwork, LinkedIn, and direct clinic applications.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#ebf2f5] text-sm">
                    <div>
                      <p className="font-medium text-[#0B213F]">1-on-1 Feedback</p>
                      <p className="text-gray-500 mt-0.5">Direct grading on every clinical &amp; VOB assignment</p>
                    </div>
                    <div>
                      <p className="font-medium text-[#0B213F]">Verified Certificate</p>
                      <p className="text-gray-500 mt-0.5">Issued upon completing cohort assessments</p>
                    </div>
                    <div>
                      <p className="font-medium text-[#0B213F]">Alumni Network</p>
                      <p className="text-gray-500 mt-0.5">Ongoing peer support &amp; remote job leads</p>
                    </div>
                  </div>
                </div>

                {/* Right: Navy Admissions & Tuition Card */}
                <div className="lg:col-span-5 bg-[#0B213F] text-white p-8 sm:p-10 flex flex-col justify-between space-y-8">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm text-[#26c6c8]">
                      <span className="w-1 h-1 bg-[#26c6c8]" aria-hidden="true" />
                      <span>{cohortName} Admissions Open</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-300">Full 6-Week Tuition</p>
                      <p className="text-3xl sm:text-4xl font-semibold text-white mt-1">
                        KES {coursePrice.toLocaleString()}
                      </p>
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed">
                      Includes all live weekend Zoom sessions, HD recordings, EMR &amp; portal lab exercises, portfolio review, and your official completion certificate. Starting in{" "}
                      <strong className="text-white">{courseStartDate}</strong>.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <KinfieldButton
                      label={`Enroll in ${cohortName} Now`}
                      onClick={() => router.push("/checkout")}
                      variant="white"
                      size="lg"
                      icon="arrow_forward"
                      className="w-full font-medium text-[#0B213F]"
                    />
                    <Link
                      href="/contact"
                      className="w-full inline-flex items-center justify-center px-6 py-3 rounded border border-white/20 hover:bg-white/10 text-sm font-medium text-white transition-colors"
                    >
                      Ask Admissions About Installments
                    </Link>
                  </div>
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
