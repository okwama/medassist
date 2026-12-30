"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { KinfieldNavbar } from "@/components/navigation/kinfield-navbar"
import { KinfieldFooter } from "@/components/navigation/kinfield-footer"
import { KinfieldButton } from "@/components/base/buttons/kinfield-button"
import { ScrollReveal } from "@/components/marketing/scroll-reveal"
import { MaterialIcon } from "@/components/base/icon/material-icon"
import {
  DEFAULT_HERO_IMAGE,
  PublicCourseSettings,
  usePublicSettings,
} from "@/hooks/use-public-settings"

export interface HomeTestimonial {
  quote: string
  name: string
  role: string
  image: string
}

export const DEFAULT_AVATAR = encodeURI("/—Pngtree—user avatar placeholder.png")

const FALLBACK_TESTIMONIALS: HomeTestimonial[] = [
  {
    quote:
      "Before joining MedAssist, I wasn't sure I was developing the right clinical skills for international healthcare clients. Through hands-on assignments in real EHRs and real-world documentation drills, I built true confidence in my abilities. Instructor Purity was genuinely invested in our growth, and our cohort community was supportive from day one.",
    name: "Melanie Howirtz",
    role: "Graduate · Certified Medical Virtual Assistant",
    image: "/melanie-howirtz.avif",
  },
  {
    quote:
      "The hands-on EMR and CoverMyMeds practical labs were the game-changer for me. Within three weeks of graduating, I aced a technical clinical interview with a private US cardiology group. MedAssist gave me real competence, not just slides.",
    name: "Faith Kiprono",
    role: "Alumna · Remote Telehealth Coordinator",
    image: "",
  },
  {
    quote:
      "As a registered nurse looking to pivot into remote administration, the HIPAA compliance and insurance verification training exceeded my expectations. The live mentorship sessions made complex US billing workflows effortless to understand.",
    name: "David Ochieng",
    role: "Graduate · Clinical Prior Authorization Specialist",
    image: "",
  },
]

function stripQuotes(text: string) {
  return text.trim().replace(/^["“”']+|["“”']+$/g, "")
}

interface HomeLandingClientProps {
  initialSettings?: Partial<PublicCourseSettings>
  approvedTestimonials?: HomeTestimonial[]
}

export function HomeLandingClient({ initialSettings, approvedTestimonials = [] }: HomeLandingClientProps) {
  const router = useRouter()
  const { cohortName, courseStartDate, coursePrice, heroImageUrl } =
    usePublicSettings(initialSettings)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [currentTestimonial, setCurrentTestimonial] = useState(0)

  const activeHeroSrc = heroImageUrl?.trim() ? heroImageUrl.trim() : DEFAULT_HERO_IMAGE

  const handleEnrollClick = () => {
    router.push("/checkout")
  }

  // Approved reviews from Neon (/admin/testimonials) take priority; defaults only when none are approved
  const testimonials = (approvedTestimonials.length > 0 ? approvedTestimonials : FALLBACK_TESTIMONIALS).map(
    (t) => ({
      ...t,
      quote: stripQuotes(t.quote),
      image: t.image?.trim() ? t.image.trim() : DEFAULT_AVATAR,
    })
  )
  const activeTestimonial = testimonials[currentTestimonial % testimonials.length]

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const faqs = [
    {
      q: "What programs does MedAssist offer?",
      a: "MedAssist Academy offers a comprehensive 6-week live online training programme covering Clinical Documentation (SOAP/DAP notes), US EMR/EHR navigation, Telehealth Scheduling, Insurance Verification, Billing, and Coding, and Prior Authorizations (CoverMyMeds).",
    },
    {
      q: `How do I apply and secure a spot in ${cohortName}?`,
      a: `You can enroll directly through our secure Paystack checkout portal. Simply select your payment method (instant M-Pesa or card), complete the KES ${coursePrice.toLocaleString()} tuition fee, and receive immediate onboarding credentials.`,
    },
    {
      q: "Do I need a prior medical background to enroll?",
      a: "No prior medical background is mandatory. While healthcare backgrounds (nursing, pharmacy, biology) are welcome, our foundational modules are engineered from the ground up to take ambitious beginners to job-ready clinical assistants.",
    },
    {
      q: "When are classes held and what is the schedule?",
      a: `The program runs for 6 weeks, with ${cohortName} starting in ${courseStartDate}. Live interactive Zoom classes take place every Saturday and Sunday from 7:00 PM to 8:00 PM (EAT), recorded in HD for flexible review.`,
    },
    {
      q: "What certification and deliverables do I graduate with?",
      a: "Upon completion, you receive a verified, tamper-proof Certificate of Completion and an industry-vetted career portfolio containing verified clinical work samples ready to attach to your proposals on freelancer platforms such as Upwork and LinkedIn.",
    },
    {
      q: "Is flexible installment payment supported?",
      a: "Yes. In addition to single full payment, students can request a 2-installment split arrangement by contacting our admissions support team.",
    },
  ]

  return (
    <div className="font-sans antialiased text-[#0B213F] bg-white min-h-screen flex flex-col">
      {/* Top Announcement Ribbon */}
      <div className="bg-[#0B213F] text-white text-sm py-2 px-4 border-b border-white/10">
        <div className="max-w-[1240px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-none bg-[#009698]" aria-hidden="true"></span>
            <span className="text-gray-300">
              {cohortName} starting in {courseStartDate} · Live Zoom Sessions &amp; Direct Mentorship
            </span>
          </div>
          <Link
            href="/checkout"
            className="hidden sm:inline-flex items-center gap-1 font-medium text-[#26c6c8] hover:text-white transition-colors"
          >
            <span>Reserve spot</span>
            <MaterialIcon name="arrow_forward" className="text-base" />
          </Link>
        </div>
      </div>

      {/* Kinfield Standard Navbar */}
      <KinfieldNavbar variant="overlay" onEnrollClick={handleEnrollClick} />

      {/* Main Page Content */}
      <main className="flex-grow">
        {/* =========================================================================
            1. HERO SECTION (FULL BLEED COVER + BOTTOM TWO-COLUMN ARCHITECTURE)
            ========================================================================= */}
        <section className="relative text-white min-h-[640px] md:min-h-[720px] flex items-end overflow-hidden pb-16 md:pb-24 px-6 md:px-12 border-b border-[#ebf2f5]">
          {/* Full-Bleed Hero Cover Image (Custom Cloudinary upload or /hero-graduate.jpg default) */}
          <Image
            key={activeHeroSrc}
            src={activeHeroSrc}
            alt="MedAssist Academy Healthcare Graduates"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center pointer-events-none"
            quality={92}
          />

          {/* Natural Scrim Gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061527] via-[#0B213F]/70 to-[#0B213F]/55"
          />

          {/* Bottom Two-Column Split */}
          <div className="relative max-w-[1240px] w-full mx-auto z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md px-3.5 py-1 text-sm font-medium text-[#26c6c8] mb-4 border border-white/15">
                <span className="w-1.5 h-1.5 rounded-none bg-[#009698]"></span>
                <span>{cohortName} starting in {courseStartDate}</span>
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-semibold leading-[1.1] text-white">
                Build Future at MedAssist Academy
              </h1>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <p className="text-base sm:text-lg text-gray-200 leading-relaxed font-normal">
                A modern campus for ambitious healthcare professionals, hands-on learning, supportive mentors, and global-ready certifications designed to help you thrive.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <KinfieldButton
                  label="Explore Programs"
                  onClick={handleEnrollClick}
                  variant="white"
                  size="lg"
                  icon="arrow_forward"
                  className="font-medium text-[#0B213F]"
                />
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-white/90 hover:text-white px-4 py-3 rounded hover:bg-white/10 transition-colors"
                >
                  <span>View Curriculum</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. ABOUT SECTION (EDITORIAL 2-COLUMN SPLIT + TIE-LINES & VALUES)
            ========================================================================= */}
        <section className="py-16 md:py-24 px-6 bg-white border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start pb-16">
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-2 mb-4 text-sm font-normal text-[#0B213F]">
                    <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                    <span>About MedAssist</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#0B213F] leading-tight">
                    A Modern Medical Academy Built for Real-World Impact
                  </h2>
                </div>

                <div className="lg:col-span-7 space-y-5 text-base sm:text-lg text-gray-600 leading-relaxed">
                  <p>
                    MedAssist is a forward-thinking healthcare training academy focused on practical learning, clinical documentation excellence, and meaningful career mobility. Our classes blend strong medical foundations with real-world projects, so students graduate with skills, confidence, and a clear direction.
                  </p>
                  <p>
                    Beyond the classroom, students train directly on leading US cloud EMRs, practice prior authorizations on CoverMyMeds, and learn from clinical mentors who bring real professional experience into teaching.
                  </p>
                </div>
              </div>
            </ScrollReveal>

            <div className="tie-line-x" aria-hidden="true" />

            <ScrollReveal delayMs={100}>
              <div className="pt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-5 relative overflow-hidden aspect-[4/3] sm:aspect-[16/11] bg-gray-100 border border-[#ebf2f5]">
                  <Image
                    src="/69e5878c86a2ce4cb8ddcf99_Image.avif"
                    alt="MedAssist Students in Classroom"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>

                <div className="lg:col-span-7 space-y-6">
                  <div className="flex items-center gap-2 text-sm font-normal text-[#0B213F]">
                    <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                    <span>What We Stand For</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-medium text-[#0B213F] leading-snug">
                    Simple principles that shape every class, lab, and campus experience.
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                    <div className="p-5 rounded-lg bg-[#f8fbfc] border border-[#ebf2f5] hover:border-[#009698]/30 transition-colors">
                      <span className="text-sm font-medium text-[#009698]">01</span>
                      <h4 className="text-base font-medium text-[#0B213F] mt-1 mb-1">Student-First Mentorship</h4>
                      <p className="text-sm text-gray-600 leading-relaxed">Personalized feedback on SOAP notes with direct access to instructor Purity.</p>
                    </div>

                    <div className="p-5 rounded-lg bg-[#f8fbfc] border border-[#ebf2f5] hover:border-[#009698]/30 transition-colors">
                      <span className="text-sm font-medium text-[#009698]">02</span>
                      <h4 className="text-base font-medium text-[#0B213F] mt-1 mb-1">Practical Lab Sandbox</h4>
                      <p className="text-sm text-gray-600 leading-relaxed">Hands-on practice in real EHRs, prior authorizations, and insurance verification portals.</p>
                    </div>

                    <div className="p-5 rounded-lg bg-[#f8fbfc] border border-[#ebf2f5] hover:border-[#009698]/30 transition-colors">
                      <span className="text-sm font-medium text-[#009698]">03</span>
                      <h4 className="text-base font-medium text-[#0B213F] mt-1 mb-1">Global-Ready Credential</h4>
                      <p className="text-sm text-gray-600 leading-relaxed">Receive an industry-recognized certificate verified for international healthcare teams.</p>
                    </div>

                    <div className="p-5 rounded-lg bg-[#f8fbfc] border border-[#ebf2f5] hover:border-[#009698]/30 transition-colors">
                      <span className="text-sm font-medium text-[#009698]">04</span>
                      <h4 className="text-base font-medium text-[#0B213F] mt-1 mb-1">Career Portfolio Foundation</h4>
                      <p className="text-sm text-gray-600 leading-relaxed">Graduate with verified clinical work samples and an optimized profile ready for freelancer platforms and clients.</p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* =========================================================================
            3. BROWSE PROGRAMS SECTION
            ========================================================================= */}
        <section className="py-16 md:py-24 px-6 bg-[#f8fbfc] border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="text-center max-w-2xl mx-auto mb-14">
                <div className="inline-flex items-center gap-2 mb-3 text-sm font-normal text-[#0B213F]">
                  <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                  <span>Curriculum &amp; Tracks</span>
                </div>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#0B213F]">
                  Browse Programs
                </h2>
                <p className="text-gray-600 mt-2 text-base">
                  Focused, high-impact modules engineered to transition beginners and healthcare professionals into certified remote medical virtual assistants.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <ScrollReveal delayMs={50}>
                <div className="h-full bg-white p-6 border border-[#ebf2f5] flex flex-col justify-between hover:border-[#009698]/40 transition-colors duration-300 group">
                  <div>
                    <div className="mb-5">
                      <div className="w-10 h-10 rounded bg-[#f8fbfc] border border-[#ebf2f5] flex items-center justify-center">
                        <MaterialIcon name="description" className="text-xl text-[#0B213F]" />
                      </div>
                    </div>
                    <h3 className="text-xl font-medium text-[#0B213F] mb-2 group-hover:text-[#009698] transition-colors">
                      Clinical Documentation
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Master SOAP &amp; DAP note writing, medical terminology, and HIPAA compliance protocols for US physicians.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#ebf2f5] flex items-center justify-between text-sm text-gray-500 font-medium">
                    <span>Week 1 · Live Zoom</span>
                    <MaterialIcon name="arrow_forward" className="text-base text-[#009698] transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delayMs={100}>
                <div className="h-full bg-white p-6 border border-[#ebf2f5] flex flex-col justify-between hover:border-[#009698]/40 transition-colors duration-300 group">
                  <div>
                    <div className="mb-5">
                      <div className="w-10 h-10 rounded bg-[#f8fbfc] border border-[#ebf2f5] flex items-center justify-center">
                        <MaterialIcon name="devices" className="text-xl text-[#0B213F]" />
                      </div>
                    </div>
                    <h3 className="text-xl font-medium text-[#0B213F] mb-2 group-hover:text-[#009698] transition-colors">
                      EHR &amp; Telehealth
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Navigate leading US cloud EMR platforms and manage multi-provider calendar coordination across US timezones.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#ebf2f5] flex items-center justify-between text-sm text-gray-500 font-medium">
                    <span>Week 2 · Interactive</span>
                    <MaterialIcon name="arrow_forward" className="text-base text-[#009698] transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delayMs={150}>
                <div className="h-full bg-white p-6 border border-[#ebf2f5] flex flex-col justify-between hover:border-[#009698]/40 transition-colors duration-300 group">
                  <div>
                    <div className="mb-5">
                      <div className="w-10 h-10 rounded bg-[#f8fbfc] border border-[#ebf2f5] flex items-center justify-center">
                        <MaterialIcon name="verified_user" className="text-xl text-[#0B213F]" />
                      </div>
                    </div>
                    <h3 className="text-xl font-medium text-[#0B213F] mb-2 group-hover:text-[#009698] transition-colors">
                      Insurance Verification, Billing, and Coding
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Verify commercial &amp; government insurance benefits (Aetna, Cigna, BCBS), calculate copays &amp; deductibles, and learn foundational medical billing and coding.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#ebf2f5] flex items-center justify-between text-sm text-gray-500 font-medium">
                    <span>Week 3 · Practical</span>
                    <MaterialIcon name="arrow_forward" className="text-base text-[#009698] transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delayMs={200}>
                <div className="h-full bg-white p-6 border border-[#ebf2f5] flex flex-col justify-between hover:border-[#009698]/40 transition-colors duration-300 group">
                  <div>
                    <div className="mb-5">
                      <div className="w-10 h-10 rounded bg-[#f8fbfc] border border-[#ebf2f5] flex items-center justify-center">
                        <MaterialIcon name="assignment_turned_in" className="text-xl text-[#0B213F]" />
                      </div>
                    </div>
                    <h3 className="text-xl font-medium text-[#0B213F] mb-2 group-hover:text-[#009698] transition-colors">
                      Prior Authorizations
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      Electronic prior authorizations in CoverMyMeds, denial management, and assembling your verified clinical work samples.
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#ebf2f5] flex items-center justify-between text-sm text-gray-500 font-medium">
                    <span>Weeks 4–6 · Capstone</span>
                    <MaterialIcon name="arrow_forward" className="text-base text-[#009698] transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </ScrollReveal>
            </div>

            <div className="mt-14 py-6 px-6 rounded-lg bg-white border border-[#ebf2f5] text-center">
              <p className="text-sm font-normal text-gray-500 mb-4">
                Industry-Standard Platforms Trained Live in Class
              </p>
              <div className="flex flex-wrap justify-center items-center gap-6 md:gap-12 text-gray-600 font-medium text-sm">
                <span className="flex items-center gap-1.5"><MaterialIcon name="medical_information" className="text-[#009698]" /> Cloud US EMRs</span>
                <span className="flex items-center gap-1.5"><MaterialIcon name="prescriptions" className="text-[#009698]" /> CoverMyMeds</span>
                <span className="flex items-center gap-1.5"><MaterialIcon name="health_and_safety" className="text-[#009698]" /> Availity Portal</span>
                <span className="flex items-center gap-1.5"><MaterialIcon name="monitor_heart" className="text-[#009698]" /> Kareo Clinical</span>
                <span className="flex items-center gap-1.5"><MaterialIcon name="video_call" className="text-[#009698]" /> Zoom Healthcare</span>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            4. TESTIMONIALS SECTION
            ========================================================================= */}
        <section className="py-16 md:py-24 px-6 bg-white border-b border-[#ebf2f5]">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-start">
                <div className="lg:col-span-4 lg:pr-12 pb-8 lg:pb-0 lg:border-r border-[#ebf2f5]">
                  <div className="flex items-center gap-2 mb-3 text-sm font-normal text-[#0B213F]">
                    <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                    <span>Testimonials</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#0B213F]">
                    From Our Students
                  </h2>
                </div>

                <div className="lg:col-span-8 lg:pl-12 space-y-8">
                  <blockquote className="text-xl sm:text-2xl text-[#0B213F] font-normal leading-relaxed min-h-[140px] transition-opacity duration-300">
                    &ldquo;{activeTestimonial.quote}&rdquo;
                  </blockquote>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-4 border-t border-[#ebf2f5]">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-lg overflow-hidden relative bg-[#f8fbfc] border border-[#ebf2f5] shrink-0">
                        <Image
                          key={activeTestimonial.image}
                          src={activeTestimonial.image}
                          alt={activeTestimonial.name}
                          fill
                          sizes="56px"
                          className={activeTestimonial.image === DEFAULT_AVATAR ? "object-contain p-1" : "object-cover"}
                        />
                      </div>
                      <div>
                        <h4 className="font-medium text-base text-[#0B213F]">
                          {activeTestimonial.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {activeTestimonial.role}
                        </p>
                      </div>
                    </div>

                    <div className={`flex items-center gap-3 ${testimonials.length < 2 ? "invisible" : ""}`}>
                      <button
                        onClick={prevTestimonial}
                        aria-label="Previous testimonial"
                        className="w-10 h-10 rounded-full border border-[#ebf2f5] bg-white hover:bg-gray-100 text-[#0B213F] flex items-center justify-center transition-colors focus:outline-none"
                      >
                        <MaterialIcon name="arrow_back" className="text-lg" />
                      </button>
                      <button
                        onClick={nextTestimonial}
                        aria-label="Next testimonial"
                        className="w-10 h-10 rounded-full border border-[#ebf2f5] bg-white hover:bg-gray-100 text-[#0B213F] flex items-center justify-center transition-colors focus:outline-none"
                      >
                        <MaterialIcon name="arrow_forward" className="text-lg" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* =========================================================================
            5. HELP CENTER FAQ SECTION
            ========================================================================= */}
        <section className="py-16 md:py-24 px-6 bg-white">
          <div className="max-w-[1240px] mx-auto">
            <ScrollReveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-start">
                <div className="lg:col-span-5 lg:pr-12 pb-10 lg:pb-0 lg:border-r border-[#ebf2f5] space-y-8">
                  <div>
                    <div className="flex items-center gap-2 mb-3 text-sm font-normal text-[#0B213F]">
                      <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                      <span>FAQ</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-[#0B213F]">
                      Help Center
                    </h2>
                    <p className="text-gray-600 mt-2 text-base leading-relaxed">
                      Explore common questions from students and sponsors, answered by our admissions team.
                    </p>
                  </div>

                  <div className="pt-6 border-t border-[#ebf2f5]">
                    <p className="text-sm text-gray-500 font-medium mb-1">
                      Or get in touch with our Support Team.
                    </p>
                    <a
                      href="mailto:info@medassistva.co.ke"
                      className="text-base font-medium text-[#0B213F] hover:text-[#009698] transition-colors"
                    >
                      info@medassistva.co.ke
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-7 lg:pl-12 divide-y divide-[#ebf2f5]">
                  {faqs.map((faq, idx) => {
                    const isOpen = openFaq === idx
                    return (
                      <div key={idx} className="py-4">
                        <button
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="w-full text-left flex items-start gap-4 py-2 group focus:outline-none"
                        >
                          <span
                            className="text-lg font-light text-gray-500 group-hover:text-[#009698] transition-transform duration-200 mt-0.5 shrink-0"
                            aria-hidden="true"
                          >
                            {isOpen ? "−" : "+"}
                          </span>
                          <span className="text-base font-medium text-[#0B213F] group-hover:text-[#009698] transition-colors">
                            {faq.q}
                          </span>
                        </button>

                        <div
                          className={`overflow-hidden transition-all duration-300 ease-in-out pl-8 ${
                            isOpen ? "max-h-96 opacity-100 pt-2 pb-2" : "max-h-0 opacity-0"
                          }`}
                        >
                          <p className="text-base text-gray-600 leading-relaxed">
                            {faq.a}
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
      </main>

      <KinfieldFooter />
    </div>
  )
}
