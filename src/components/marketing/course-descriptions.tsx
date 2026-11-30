"use client"

import { useState } from "react"

interface Module {
  week: string
  title: string
  tagline: string
  description: string
  tools: string[]
  skills: string[]
  deliverable: string
}

const modules: Module[] = [
  {
    week: "Week 1",
    title: "Clinical Documentation & HIPAA Compliance",
    tagline: "Master SOAP & DAP notes with US healthcare standards",
    description: "Learn medical terminology, patient confidentiality laws (HIPAA), and how US clinics document patient encounters. You will practice drafting standardized clinical notes that US physicians review and sign off on.",
    tools: ["HIPAA Standards", "Google Docs Clinical Templates", "Medical Terminology Glossaries"],
    skills: ["SOAP Note Structuring", "DAP Notes", "Referral & Discharge Summaries", "Patient Confidentiality"],
    deliverable: "Standardized SOAP & DAP clinical documentation sample for your portfolio.",
  },
  {
    week: "Week 2",
    title: "EMR / EHR Systems & Patient Coordination",
    tagline: "Navigate cloud EHRs and manage US clinical schedules",
    description: "Get hands-on training with electronic medical records (EMR). Learn how to register patients, navigate patient charts, schedule telehealth vs. in-person appointments across US timezones (EST, CST, PST), and handle communication.",
    tools: ["DrChrono EHR", "Google Calendar (US Timezones)", "VoIP & Patient Portals"],
    skills: ["Patient Intake & Demographics", "Timezone Scheduling", "EHR Navigation", "Recall Lists"],
    deliverable: "Completed patient chart setup & multi-provider schedule simulation.",
  },
  {
    week: "Week 3",
    title: "Insurance Verification of Benefits (VOB)",
    tagline: "Verify copays, deductibles & coverage before patient visits",
    description: "Insurance verification is one of the highest-paying skills for medical VAs. Learn how to verify commercial insurance (Aetna, Cigna, Blue Cross Blue Shield) and government plans (Medicare & Medicaid), calculate patient copays, deductibles, and out-of-pocket maximums.",
    tools: ["Availity Portal", "DrChrono Eligibility Checker", "Payer Portals"],
    skills: ["Verification of Benefits (VOB)", "Copay & Coinsurance Calculation", "Deductible Tracking", "In-Network vs. Out-of-Network"],
    deliverable: "Verified VOB summary sheet ready for physician submission.",
  },
  {
    week: "Week 4",
    title: "Medical Scribing & Remote Patient Monitoring (RPM)",
    tagline: "Turn doctor-patient recordings into precise medical charts",
    description: "Step into the role of a virtual medical scribe. Listen to simulated clinical encounters and transcribe doctor-patient dialogues in real time. Also learn Remote Patient Monitoring (RPM) log tracking for chronic care patients (hypertension, diabetes).",
    tools: ["Loom / Audio Transcripts", "DrChrono Encounter Forms", "RPM Tracking Sheets"],
    skills: ["Real-time Medical Scribing", "HPI (History of Present Illness)", "Assessment & Plan Formatting", "RPM Log Verification"],
    deliverable: "A fully scribed clinical encounter note evaluated by instructor Purity.",
  },
  {
    week: "Week 5",
    title: "Prior Authorizations & Claims Submission",
    tagline: "Submit medication & procedure authorizations via CoverMyMeds",
    description: "Understand why insurance claims get held up and how to submit electronic prior authorizations (ePA) for medications and specialist procedures. Learn how to draft letters of medical necessity and submit primary insurance claims.",
    tools: ["CoverMyMeds Portal", "CMS-1500 Claim Forms", "ICD-10 & CPT Code Lookups"],
    skills: ["Prior Authorization (PA) Submissions", "ICD-10 Diagnostic Coding", "CPT Procedure Pairing", "Letter of Medical Necessity"],
    deliverable: "Completed CoverMyMeds electronic authorization case study.",
  },
  {
    week: "Week 6",
    title: "Denial Management, Capstone & Career Portfolio",
    tagline: "Appeal denied claims, polish your CV & launch your Upwork profile",
    description: "Learn the revenue cycle management (RCM) workflows: why claims are denied, how to correct clearinghouse errors, and how to file appeals. In the final days, assemble your 5 work samples into a professional portfolio, optimize your Upwork profile, and prepare for client interviews.",
    tools: ["Upwork Client Pitching", "Canva Portfolio Templates", "LinkedIn Healthcare VA Setup"],
    skills: ["Denial Reason Codes & Appeals", "Portfolio Presentation", "Upwork Proposal Writing", "Contract Negotiation"],
    deliverable: "Published, verified Medical VA portfolio + Certificate of Completion.",
  },
]

export function CourseDescriptions() {
  const [selectedWeek, setSelectedWeek] = useState(0)

  return (
    <section id="curriculum" className="py-20 px-6 max-w-6xl mx-auto">
      <div className="text-center max-w-3xl mx-auto mb-14">
        <span className="text-[#009698] bg-[#009698]/10 font-medium text-xs tracking-wider uppercase px-3.5 py-1.5 rounded-full">
          Comprehensive 6-Week Curriculum
        </span>
        <h2 className="text-3xl md:text-4xl font-extrabold text-[#0B213F] font-display mt-4 mb-3 tracking-tight">
          Everything you learn to become a hired Medical VA
        </h2>
        <p className="text-base text-gray-600 max-w-xl mx-auto leading-relaxed">
          Designed for live hands-on practice. Every weekend you master real clinical software, complete assignments, and add a verified piece to your portfolio.
        </p>
      </div>

      {/* Week Selector Tabs - Unslop quiet pill tabs */}
      <div className="flex overflow-x-auto pb-4 gap-2 md:justify-center no-scrollbar mb-8">
        {modules.map((mod, idx) => (
          <button
            key={mod.week}
            type="button"
            onClick={() => setSelectedWeek(idx)}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              selectedWeek === idx
                ? "bg-[#0B213F] text-white shadow-sm"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200/80"
            }`}
          >
            {mod.week}
          </button>
        ))}
      </div>

      {/* Active Module Detail Card - Editorial styling, clean surface, zero harsh hairline */}
      <div className="bg-white rounded-2xl shadow-[0_4px_24px_rgba(11,33,63,0.06)] border border-gray-100 p-6 md:p-10 transition-all">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-6 mb-6">
          <div>
            <div className="inline-block text-xs font-semibold text-[#009698] tracking-wider uppercase mb-1">
              {modules[selectedWeek].week} Curriculum
            </div>
            <h3 className="text-2xl md:text-3xl font-bold text-[#0B213F] font-display">
              {modules[selectedWeek].title}
            </h3>
            <p className="text-sm md:text-base text-gray-500 mt-1">
              {modules[selectedWeek].tagline}
            </p>
          </div>
          <div className="bg-[#009698]/10 text-[#009698] px-3.5 py-1.5 rounded-lg text-xs font-semibold self-start md:self-auto">
            Live interactive Zoom
          </div>
        </div>

        <p className="text-gray-700 leading-relaxed text-base mb-8">
          {modules[selectedWeek].description}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-gray-50/70 rounded-xl p-5 border border-gray-100/80">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
              Key skills acquired
            </h4>
            <ul className="space-y-2">
              {modules[selectedWeek].skills.map((skill, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-800">
                  <span className="text-[#009698] font-bold">✓</span>
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gray-50/70 rounded-xl p-5 border border-gray-100/80">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
              Industry software & tools mastered
            </h4>
            <div className="flex flex-wrap gap-2">
              {modules[selectedWeek].tools.map((tool, i) => (
                <span
                  key={i}
                  className="bg-white border border-gray-200/80 text-gray-800 text-xs font-medium px-3 py-1.5 rounded-lg shadow-2xs"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-[#e6f6f6] to-[#f0faf8] rounded-xl p-5 border border-[#00A3A3]/20 flex items-start md:items-center gap-4">
          <div className="size-10 rounded-full bg-[#00A3A3] text-white flex items-center justify-center shrink-0">
            📁
          </div>
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-[#008282]">
              Tangible Portfolio Deliverable
            </h5>
            <p className="text-sm font-medium text-gray-900 mt-0.5">
              {modules[selectedWeek].deliverable}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
