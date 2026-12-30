"use client"

import { useState } from "react"
import { MaterialIcon } from "@/components/base/icon/material-icon"

interface Module {
  code: string
  week: string
  icon: string
  title: string
  tagline: string
  description: string
  tools: string[]
  skills: string[]
  deliverable: string
}

const modules: Module[] = [
  {
    code: "MOD 01",
    week: "Week 1",
    icon: "description",
    title: "Clinical Documentation & HIPAA Compliance",
    tagline: "Master SOAP & DAP notes under US healthcare privacy standards",
    description:
      "Learn medical terminology, patient confidentiality regulations (HIPAA), and how US clinics document patient encounters. You will practice drafting standardized clinical notes that US physicians review and sign off on.",
    tools: ["HIPAA Privacy Standards", "Clinical Note Templates", "Medical Terminology Glossaries"],
    skills: [
      "SOAP Note Structuring",
      "DAP Progress Notes",
      "Referral & Discharge Summaries",
      "HIPAA Patient Confidentiality",
    ],
    deliverable: "Standardized SOAP & DAP clinical documentation sample for your portfolio.",
  },
  {
    code: "MOD 02",
    week: "Week 2",
    icon: "devices",
    title: "EMR / EHR Systems & Patient Coordination",
    tagline: "Navigate US cloud EMRs and coordinate multi-provider clinical schedules",
    description:
      "Get hands-on training across four widely used US electronic medical record (EMR) platforms. Learn how to register patients, navigate patient charts, schedule telehealth and in-person appointments across US timezones (EST, CST, PST), and manage patient communications.",
    tools: ["Leading US Cloud EMRs", "Multi-Timezone Calendar Systems", "VoIP & Patient Portals"],
    skills: [
      "Patient Intake & Demographics",
      "US Timezone Scheduling",
      "Multi-EMR Chart Navigation",
      "Follow-Up & Recall Coordination",
    ],
    deliverable: "Completed patient chart setup & multi-provider schedule simulation.",
  },
  {
    code: "MOD 03",
    week: "Week 3",
    icon: "verified_user",
    title: "Insurance Verification, Billing, and Coding",
    tagline: "Verify coverage, copays & deductibles with an introduction to medical billing & coding",
    description:
      "Insurance verification and foundational billing are among the highest-demand skills for medical VAs. Learn how to verify commercial plans (Aetna, Cigna, Blue Cross Blue Shield) and government coverage (Medicare & Medicaid), calculate copays, deductibles, and out-of-pocket maximums, and build a practical introduction to US medical billing workflows and diagnostic/procedure coding.",
    tools: ["Availity Portal", "Commercial Payer Portals", "ICD-10 & CPT Coding References"],
    skills: [
      "Verification of Benefits (VOB)",
      "Copay & Deductible Calculation",
      "Intro to Medical Billing Workflows",
      "Foundational ICD-10 & CPT Coding",
    ],
    deliverable: "Verified insurance benefits & foundational billing summary sheet.",
  },
  {
    code: "MOD 04",
    week: "Week 4",
    icon: "assignment_turned_in",
    title: "Prior Authorizations & Claims Submission",
    tagline: "Submit medication & procedure authorizations via CoverMyMeds",
    description:
      "Understand why insurance approvals get delayed and how to submit electronic prior authorizations (ePA) for prescriptions and specialist procedures. Learn how to assemble supporting clinical documentation, draft letters of medical necessity, and submit clean primary claims.",
    tools: ["CoverMyMeds Portal", "CMS-1500 Claim Forms", "ICD-10 & CPT Code Lookups"],
    skills: [
      "Electronic Prior Authorizations (ePA)",
      "ICD-10 Diagnostic Pairing",
      "CPT Procedure Lookup",
      "Letters of Medical Necessity",
    ],
    deliverable: "Completed CoverMyMeds electronic prior authorization case study.",
  },
  {
    code: "MOD 05",
    week: "Week 5",
    icon: "graphic_eq",
    title: "Medical Scribing & Remote Patient Monitoring (RPM)",
    tagline: "Turn doctor-patient encounters into structured clinical charts",
    description:
      "Step into the role of a remote medical scribe. Listen to simulated clinical consultations and document physician-patient dialogues accurately. Also learn Remote Patient Monitoring (RPM) vitals tracking and escalation logs for chronic care management (hypertension, diabetes).",
    tools: ["Clinical Audio Transcripts", "EHR Encounter Templates", "RPM Vitals Tracking Logs"],
    skills: [
      "Real-Time Medical Scribing",
      "HPI (History of Present Illness)",
      "Assessment & Plan Formatting",
      "RPM Chronic Care Log Review",
    ],
    deliverable: "Fully scribed clinical encounter note evaluated by instructor Purity.",
  },
  {
    code: "MOD 06",
    week: "Week 6",
    icon: "folder_open",
    title: "Denial Management, Capstone & Career Portfolio",
    tagline: "Resolve claim denials and launch your portfolio across global freelancer platforms",
    description:
      "Learn end-to-end revenue cycle management (RCM) follow-up: why claims get denied, how to resolve clearinghouse rejections, and how to submit structured appeals. In the final sessions, compile your verified work samples into a polished client-facing portfolio, optimize your presence on freelancer platforms such as Upwork and LinkedIn, and practice technical client interviews.",
    tools: ["Upwork & LinkedIn Profiles", "Client Portfolio Templates", "Freelancer Proposal Frameworks"],
    skills: [
      "Denial Reason Codes & Appeals",
      "Clinical Portfolio Presentation",
      "Freelancer Proposal & Bid Writing",
      "Remote Contract Readiness",
    ],
    deliverable: "Published, verified Medical VA portfolio + Official Certificate of Completion.",
  },
]

export function CourseDescriptions() {
  const [openWeeks, setOpenWeeks] = useState<number[]>([0])

  const allExpanded = openWeeks.length === modules.length

  const toggleWeek = (idx: number) => {
    setOpenWeeks((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    )
  }

  const toggleAll = () => {
    setOpenWeeks(allExpanded ? [0] : modules.map((_, i) => i))
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      {/* Left Column: Sticky Kinfield Section Header */}
      <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
        <div className="flex items-center gap-2 text-sm font-normal text-[#0B213F]">
          <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
          <span>Core Curriculum</span>
        </div>

        <h2 className="text-3xl sm:text-4xl font-medium text-[#0B213F] leading-tight">
          6-Week Module Syllabus
        </h2>

        <p className="text-base text-gray-600 leading-relaxed">
          Every weekend combines live Zoom instruction with guided practical assignments so you build verified clinical and administrative work samples week by week.
        </p>

        <div className="pt-2">
          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-[#ebf2f5] bg-white hover:border-[#009698]/40 text-sm font-medium text-[#0B213F] transition-colors cursor-pointer"
          >
            <MaterialIcon
              name={allExpanded ? "unfold_less" : "unfold_more"}
              className="text-base text-[#009698]"
            />
            <span>{allExpanded ? "Collapse Modules" : "Expand All 6 Weeks"}</span>
          </button>
        </div>
      </div>

      {/* Right Column: Scannable Architectural Accordion Ledger */}
      <div className="lg:col-span-8 bg-white border border-[#ebf2f5] divide-y divide-[#ebf2f5]">
        {modules.map((mod, idx) => {
          const isOpen = openWeeks.includes(idx)
          const panelId = `syllabus-panel-${idx}`

          return (
            <div key={mod.code} className="transition-colors">
              <h3>
                <button
                  type="button"
                  onClick={() => toggleWeek(idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full text-left p-6 sm:p-7 flex items-start justify-between gap-4 hover:bg-[#f8fbfc]/70 transition-colors group cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#009698]"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-6 text-xl font-light text-gray-400 group-hover:text-[#009698] transition-colors shrink-0 mt-0.5"
                    >
                      {isOpen ? "−" : "+"}
                    </span>

                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#009698]">
                        <span>{mod.code}</span>
                        <span className="text-gray-300">·</span>
                        <span>{mod.week}</span>
                        <span className="text-gray-300">·</span>
                        <span className="font-sans text-gray-500">Live Interactive Zoom</span>
                      </div>
                      <div className="text-lg sm:text-xl font-medium text-[#0B213F] group-hover:text-[#009698] transition-colors">
                        {mod.title}
                      </div>
                      <p className="text-sm text-gray-500 font-normal">{mod.tagline}</p>
                    </div>
                  </div>

                  <div className="hidden sm:flex w-10 h-10 rounded bg-[#f8fbfc] border border-[#ebf2f5] items-center justify-center shrink-0">
                    <MaterialIcon name={mod.icon} className="text-lg text-[#0B213F]" />
                  </div>
                </button>
              </h3>

              {isOpen && (
                <div
                  id={panelId}
                  className="px-6 sm:px-7 pb-7 pt-1 sm:pl-16 space-y-6 border-t border-[#ebf2f5]/60 bg-white"
                >
                  <p className="text-base text-gray-600 leading-relaxed pt-4">{mod.description}</p>

                  {/* Skills & Tools Architectural 2-Column Split */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="p-5 bg-[#f8fbfc] border border-[#ebf2f5] space-y-3">
                      <h4 className="text-sm font-medium text-[#0B213F]">Key Competencies</h4>
                      <ul className="space-y-2 text-sm text-gray-600">
                        {mod.skills.map((skill) => (
                          <li key={skill} className="flex items-start gap-2.5">
                            <MaterialIcon
                              name="check"
                              className="text-base text-[#009698] shrink-0 mt-0.5"
                            />
                            <span>{skill}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-5 bg-[#f8fbfc] border border-[#ebf2f5] space-y-3">
                      <h4 className="text-sm font-medium text-[#0B213F]">
                        Platforms &amp; Frameworks
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {mod.tools.map((tool) => (
                          <span
                            key={tool}
                            className="px-3 py-1.5 rounded bg-white border border-[#ebf2f5] text-xs font-medium text-[#0B213F]"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Portfolio Deliverable Row */}
                  <div className="p-4 bg-[#f8fbfc] border border-[#ebf2f5] flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded bg-white border border-[#ebf2f5] flex items-center justify-center shrink-0">
                      <MaterialIcon name="task_alt" className="text-lg text-[#009698]" />
                    </div>
                    <div className="text-sm">
                      <span className="font-medium text-[#0B213F]">Portfolio Deliverable: </span>
                      <span className="text-gray-600">{mod.deliverable}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
