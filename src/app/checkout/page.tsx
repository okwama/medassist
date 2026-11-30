"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { KinfieldNavbar } from "@/components/navigation/kinfield-navbar"
import { KinfieldFooter } from "@/components/navigation/kinfield-footer"
import { KinfieldButton } from "@/components/base/buttons/kinfield-button"
import { MaterialIcon } from "@/components/base/icon/material-icon"

const studyLevels = [
  { id: "Certificate", label: "Certificate" },
  { id: "Diploma", label: "Diploma" },
  { id: "Degree", label: "Degree" },
  { id: "Masters", label: "Masters" },
  { id: "PhD", label: "PhD" },
  { id: "Working Professional", label: "Working Professional" },
]

const referralOptions = [
  { id: "Instagram", label: "Instagram" },
  { id: "TikTok", label: "TikTok" },
  { id: "Referred by a friend", label: "Referred by a friend" },
  { id: "University", label: "University / Campus" },
  { id: "Other", label: "Other" },
]

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^(?:(?:\+?254|0)(?:7|1)\d{8}|\+[1-9]\d{6,14})$/

type FieldKey = "name" | "email" | "phone" | "county" | "referral"

export default function CheckoutPage() {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2>(1)

  // Dynamic course settings
  const [courseName, setCourseName] = useState("Medical Virtual Assistant Programme")
  const [courseDuration, setCourseDuration] = useState("6 Weeks · Sat & Sun")
  const [courseStartDate, setCourseStartDate] = useState("15 August 2026")
  const [coursePrice, setCoursePrice] = useState(8000)
  const [lightweightMode, setLightweightMode] = useState(false)

  // Student form fields
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [county, setCounty] = useState("")
  const [studyLevel, setStudyLevel] = useState("Working Professional")
  const [referral, setReferral] = useState("")

  // Validation & submission state
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({})
  const [formError, setFormError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Refs for accessible focus management across steps and validation errors
  const step1HeadingRef = useRef<HTMLHeadingElement>(null)
  const step2HeadingRef = useRef<HTMLHeadingElement>(null)
  const nameInputRef = useRef<HTMLInputElement>(null)
  const emailInputRef = useRef<HTMLInputElement>(null)
  const phoneInputRef = useRef<HTMLInputElement>(null)
  const countyInputRef = useRef<HTMLInputElement>(null)
  const referralSelectRef = useRef<HTMLSelectElement>(null)

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch("/api/public/settings")
        if (!res.ok) return

        const data = await res.json()
        setCourseName(data.courseName || "Medical Virtual Assistant Programme")
        setCourseDuration(data.courseDuration || "6 Weeks · Sat & Sun")
        setCourseStartDate(data.courseStartDate || "15 August 2026")
        setCoursePrice(Number(data.coursePrice || 8000))
        setLightweightMode(Boolean(data.lightweightMode))
      } catch (err) {
        console.error("Failed to load public settings", err)
      }
    }

    loadSettings()
  }, [])

  const validateField = (key: FieldKey, value: string): string => {
    const trimmed = value.trim()
    switch (key) {
      case "name":
        return trimmed.length >= 2 ? "" : "Enter your full name as it should appear on your certificate."
      case "email":
        return EMAIL_REGEX.test(trimmed) ? "" : "Enter a valid email address (e.g. jane@example.com)."
      case "phone": {
        const cleanPhone = trimmed.replace(/[\s()-]+/g, "")
        return PHONE_REGEX.test(cleanPhone)
          ? ""
          : "Enter a valid Kenyan mobile number (07XXXXXXXX) or international format (+254...)."
      }
      case "county":
        return trimmed ? "" : "Enter your county or city."
      case "referral":
        return trimmed ? "" : "Select how you heard about MedAssist Academy."
    }
  }

  const handleBlur = (key: FieldKey, value: string) => {
    if (!touched[key]) return
    const err = validateField(key, value)
    setFieldErrors((prev) => ({ ...prev, [key]: err || undefined }))
  }

  const clearFieldErrorOnInput = (key: FieldKey, value: string) => {
    setTouched((prev) => ({ ...prev, [key]: true }))
    if (fieldErrors[key] && !validateField(key, value)) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }))
    }
    if (formError) setFormError("")
  }

  const handleContinueToReview = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError("")

    const values: Record<FieldKey, string> = { name, email, phone, county, referral }
    const nextErrors: Partial<Record<FieldKey, string>> = {}
    const order: FieldKey[] = ["name", "email", "phone", "county", "referral"]

    for (const k of order) {
      const msg = validateField(k, values[k])
      if (msg) nextErrors[k] = msg
    }

    setTouched({ name: true, email: true, phone: true, county: true, referral: true })
    setFieldErrors(nextErrors)

    const firstInvalid = order.find((k) => Boolean(nextErrors[k]))
    if (firstInvalid) {
      const refMap = {
        name: nameInputRef,
        email: emailInputRef,
        phone: phoneInputRef,
        county: countyInputRef,
        referral: referralSelectRef,
      }
      refMap[firstInvalid].current?.focus()
      return
    }

    setStep(2)
    requestAnimationFrame(() => {
      step2HeadingRef.current?.focus()
    })
  }

  const handleBackToDetails = () => {
    setFormError("")
    setStep(1)
    requestAnimationFrame(() => {
      step1HeadingRef.current?.focus()
    })
  }

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return
    setFormError("")
    setIsSubmitting(true)

    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          county: county.trim(),
          studyLevel,
          referral,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Failed to initialize payment.")
      }

      const authUrl = data.authorization_url
      if (!authUrl) {
        throw new Error("Missing payment authorization link from Paystack.")
      }

      // Full-page navigation avoids popup blockers across mobile and in-app browsers
      window.location.assign(authUrl)
    } catch (err: any) {
      console.error("[checkout error]:", err)
      setFormError(err.message || "Unable to proceed to payment. Please try again.")
      setIsSubmitting(false)
    }
  }

  const inputBaseClass =
    "w-full min-h-[48px] px-4 py-3 rounded bg-white border text-base text-[#0B213F] placeholder:text-gray-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009698]"

  return (
    <div className="font-sans antialiased text-[#0B213F] bg-white min-h-screen flex flex-col">
      <KinfieldNavbar onEnrollClick={() => router.push("/checkout")} />

      <main className="flex-grow bg-[#f8fbfc] border-b border-[#ebf2f5]">
        <section className="py-12 md:py-20 px-6">
          <div className="max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Column: Programme Summary & Trust Details */}
            <aside className="lg:col-span-5 space-y-8 lg:sticky lg:top-28">
              <div>
                <div className="flex items-center gap-2 mb-4 text-sm font-normal text-[#0B213F]">
                  <span className="w-1 h-1 bg-[#009698]" aria-hidden="true" />
                  <span>Cohort Admissions</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0B213F] leading-[1.15]">
                  Reserve Your Spot
                </h1>
                <p className="text-base text-gray-600 mt-4 leading-relaxed">
                  Complete your registration below to secure your seat in our upcoming live cohort. Instant receipt and onboarding details are sent upon payment.
                </p>
              </div>

              {/* Tuition Card */}
              <div className="bg-white border border-[#ebf2f5] p-6 sm:p-7 space-y-5">
                <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#ebf2f5]">
                  <div>
                    <p className="text-sm text-gray-500">Full Tuition</p>
                    <p className="text-2xl sm:text-3xl font-semibold text-[#0B213F] mt-1">
                      KES {coursePrice.toLocaleString()}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded bg-[#f8fbfc] border border-[#ebf2f5] text-sm font-medium text-[#009698]">
                    One-time fee
                  </span>
                </div>

                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-gray-500">Programme</dt>
                    <dd className="font-medium text-[#0B213F] text-right">{courseName}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-gray-500">Schedule</dt>
                    <dd className="font-medium text-[#0B213F] text-right">{courseDuration}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-gray-500">Cohort Starts</dt>
                    <dd className="font-medium text-[#0B213F] text-right">{courseStartDate}</dd>
                  </div>
                </dl>

                <ul className="pt-4 border-t border-[#ebf2f5] space-y-2.5 text-sm text-gray-600">
                  <li className="flex items-center gap-2.5">
                    <MaterialIcon name="check" className="text-base text-[#009698]" />
                    <span>Live interactive weekend Zoom classes & recordings</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <MaterialIcon name="check" className="text-base text-[#009698]" />
                    <span>Hands-on DrChrono EHR & CoverMyMeds lab practice</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <MaterialIcon name="check" className="text-base text-[#009698]" />
                    <span>5 verified clinical work samples & completion certificate</span>
                  </li>
                </ul>
              </div>

              <div className="flex items-start gap-3 text-sm text-gray-500">
                <MaterialIcon name="lock" className="text-lg text-[#009698] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Payments are processed securely by <strong>Paystack</strong> with 256-bit SSL encryption. Supports <strong>M-Pesa STK Push</strong>, <strong>Visa</strong>, and <strong>Mastercard</strong>.
                </p>
              </div>
            </aside>

            {/* Right Column: Multi-Step Checkout Panel */}
            <div className="lg:col-span-7 bg-white border border-[#ebf2f5] p-6 sm:p-10">
              {/* Accessible Multi-Step Progress Indicator */}
              <nav aria-label="Enrollment progress" className="pb-6 mb-8 border-b border-[#ebf2f5]">
                <ol className="flex items-center justify-between gap-2 text-sm">
                  <li
                    aria-current={step === 1 ? "step" : undefined}
                    className="flex items-center gap-2.5"
                  >
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded text-sm font-medium ${
                        step >= 1
                          ? "bg-[#009698] text-white"
                          : "bg-[#f8fbfc] text-gray-400 border border-[#ebf2f5]"
                      }`}
                    >
                      1
                    </span>
                    <span className={step === 1 ? "font-medium text-[#0B213F]" : "text-gray-500"}>
                      Student Details
                    </span>
                  </li>

                  <li aria-hidden="true" className="flex-1 h-px bg-[#ebf2f5] mx-2 hidden sm:block" />

                  <li
                    aria-current={step === 2 ? "step" : undefined}
                    className="flex items-center gap-2.5"
                  >
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded text-sm font-medium ${
                        step >= 2
                          ? "bg-[#009698] text-white"
                          : "bg-[#f8fbfc] text-gray-400 border border-[#ebf2f5]"
                      }`}
                    >
                      2
                    </span>
                    <span className={step === 2 ? "font-medium text-[#0B213F]" : "text-gray-500"}>
                      Review & Pay
                    </span>
                  </li>

                  <li aria-hidden="true" className="flex-1 h-px bg-[#ebf2f5] mx-2 hidden sm:block" />

                  <li className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded text-sm font-medium bg-[#f8fbfc] text-gray-400 border border-[#ebf2f5]">
                      3
                    </span>
                    <span className="text-gray-400">Confirmation</span>
                  </li>
                </ol>
              </nav>

              {/* Dynamic Form Error Banner */}
              {formError && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="mb-6 p-4 rounded bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5"
                >
                  <MaterialIcon name="error_outline" className="text-lg shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* STEP 1: STUDENT DETAILS */}
              {step === 1 && (
                <form
                  method="POST"
                  action="/api/paystack/initialize"
                  noValidate
                  onSubmit={handleContinueToReview}
                  className="space-y-6"
                >
                  <div>
                    <h2
                      ref={step1HeadingRef}
                      tabIndex={-1}
                      className="text-2xl font-medium text-[#0B213F] focus:outline-none"
                    >
                      Your Student Details
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Enter your contact details for cohort access and your official certificate.
                    </p>
                  </div>

                  <div className="space-y-5">
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <label htmlFor="checkout-name" className="block text-sm font-medium text-[#0B213F]">
                        Full Name <span aria-hidden="true" className="text-[#009698]">*</span>
                      </label>
                      <input
                        ref={nameInputRef}
                        id="checkout-name"
                        name="name"
                        type="text"
                        required
                        maxLength={100}
                        autoComplete="name"
                        enterKeyHint="next"
                        placeholder="e.g. Jane Wanjiku"
                        value={name}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? "checkout-name-error" : undefined}
                        onChange={(e) => {
                          setName(e.target.value)
                          clearFieldErrorOnInput("name", e.target.value)
                        }}
                        onBlur={(e) => handleBlur("name", e.target.value)}
                        className={`${inputBaseClass} ${
                          fieldErrors.name ? "border-red-500" : "border-[#94a3b8] focus:border-[#009698]"
                        }`}
                      />
                      {fieldErrors.name && (
                        <p id="checkout-name-error" className="text-sm text-red-600 flex items-center gap-1.5">
                          <MaterialIcon name="error_outline" className="text-base" />
                          <span>{fieldErrors.name}</span>
                        </p>
                      )}
                    </div>

                    {/* Email Address */}
                    <div className="space-y-1.5">
                      <label htmlFor="checkout-email" className="block text-sm font-medium text-[#0B213F]">
                        Email Address <span aria-hidden="true" className="text-[#009698]">*</span>
                      </label>
                      <input
                        ref={emailInputRef}
                        id="checkout-email"
                        name="email"
                        type="email"
                        required
                        maxLength={100}
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        placeholder="jane@example.com"
                        value={email}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? "checkout-email-error" : "checkout-email-hint"}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          clearFieldErrorOnInput("email", e.target.value)
                        }}
                        onBlur={(e) => handleBlur("email", e.target.value)}
                        className={`${inputBaseClass} ${
                          fieldErrors.email ? "border-red-500" : "border-[#94a3b8] focus:border-[#009698]"
                        }`}
                      />
                      {fieldErrors.email ? (
                        <p id="checkout-email-error" className="text-sm text-red-600 flex items-center gap-1.5">
                          <MaterialIcon name="error_outline" className="text-base" />
                          <span>{fieldErrors.email}</span>
                        </p>
                      ) : (
                        <p id="checkout-email-hint" className="text-sm text-gray-500">
                          Your Paystack receipt and cohort joining link will be sent here.
                        </p>
                      )}
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-1.5">
                      <label htmlFor="checkout-phone" className="block text-sm font-medium text-[#0B213F]">
                        Phone / M-Pesa Number <span aria-hidden="true" className="text-[#009698]">*</span>
                      </label>
                      <input
                        ref={phoneInputRef}
                        id="checkout-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        required
                        maxLength={20}
                        autoComplete="tel"
                        enterKeyHint="next"
                        placeholder="0712 345 678 or +254712345678"
                        value={phone}
                        aria-invalid={Boolean(fieldErrors.phone)}
                        aria-describedby={fieldErrors.phone ? "checkout-phone-error" : undefined}
                        onChange={(e) => {
                          setPhone(e.target.value)
                          clearFieldErrorOnInput("phone", e.target.value)
                        }}
                        onBlur={(e) => handleBlur("phone", e.target.value)}
                        className={`${inputBaseClass} ${
                          fieldErrors.phone ? "border-red-500" : "border-[#94a3b8] focus:border-[#009698]"
                        }`}
                      />
                      {fieldErrors.phone && (
                        <p id="checkout-phone-error" className="text-sm text-red-600 flex items-center gap-1.5">
                          <MaterialIcon name="error_outline" className="text-base" />
                          <span>{fieldErrors.phone}</span>
                        </p>
                      )}
                    </div>

                    {/* County & Study Level */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label htmlFor="checkout-county" className="block text-sm font-medium text-[#0B213F]">
                          County / City <span aria-hidden="true" className="text-[#009698]">*</span>
                        </label>
                        <input
                          ref={countyInputRef}
                          id="checkout-county"
                          name="county"
                          type="text"
                          required
                          maxLength={50}
                          autoComplete="address-level2"
                          enterKeyHint="next"
                          placeholder="e.g. Nairobi"
                          value={county}
                          aria-invalid={Boolean(fieldErrors.county)}
                          aria-describedby={fieldErrors.county ? "checkout-county-error" : undefined}
                          onChange={(e) => {
                            setCounty(e.target.value)
                            clearFieldErrorOnInput("county", e.target.value)
                          }}
                          onBlur={(e) => handleBlur("county", e.target.value)}
                          className={`${inputBaseClass} ${
                            fieldErrors.county ? "border-red-500" : "border-[#94a3b8] focus:border-[#009698]"
                          }`}
                        />
                        {fieldErrors.county && (
                          <p id="checkout-county-error" className="text-sm text-red-600 flex items-center gap-1.5">
                            <MaterialIcon name="error_outline" className="text-base" />
                            <span>{fieldErrors.county}</span>
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label htmlFor="checkout-study-level" className="block text-sm font-medium text-[#0B213F]">
                          Current Background
                        </label>
                        <select
                          id="checkout-study-level"
                          name="studyLevel"
                          value={studyLevel}
                          onChange={(e) => setStudyLevel(e.target.value)}
                          className={`${inputBaseClass} border-[#94a3b8] focus:border-[#009698]`}
                        >
                          {studyLevels.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Referral Source */}
                    <div className="space-y-1.5">
                      <label htmlFor="checkout-referral" className="block text-sm font-medium text-[#0B213F]">
                        How did you hear about us? <span aria-hidden="true" className="text-[#009698]">*</span>
                      </label>
                      <select
                        ref={referralSelectRef}
                        id="checkout-referral"
                        name="referral"
                        required
                        value={referral}
                        aria-invalid={Boolean(fieldErrors.referral)}
                        aria-describedby={fieldErrors.referral ? "checkout-referral-error" : undefined}
                        onChange={(e) => {
                          setReferral(e.target.value)
                          clearFieldErrorOnInput("referral", e.target.value)
                        }}
                        onBlur={(e) => handleBlur("referral", e.target.value)}
                        className={`${inputBaseClass} ${
                          fieldErrors.referral ? "border-red-500" : "border-[#94a3b8] focus:border-[#009698]"
                        }`}
                      >
                        <option value="" disabled>
                          Select an option
                        </option>
                        {referralOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.referral && (
                        <p id="checkout-referral-error" className="text-sm text-red-600 flex items-center gap-1.5">
                          <MaterialIcon name="error_outline" className="text-base" />
                          <span>{fieldErrors.referral}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2">
                    <KinfieldButton
                      type="submit"
                      label="Proceed to Payment Review"
                      icon="arrow_forward"
                      variant="primary"
                      size="lg"
                      className="w-full min-h-[48px]"
                    />
                  </div>
                </form>
              )}

              {/* STEP 2: ORDER SUMMARY & PAYSTACK REDIRECT */}
              {step === 2 && (
                <form
                  method="POST"
                  action="/api/paystack/initialize"
                  onSubmit={handlePay}
                  className="space-y-6"
                >
                  <div>
                    <h2
                      ref={step2HeadingRef}
                      tabIndex={-1}
                      className="text-2xl font-medium text-[#0B213F] focus:outline-none"
                    >
                      Review Registration & Pay
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Confirm your registration details below before completing secure payment on Paystack.
                    </p>
                  </div>

                  {/* Registration Summary Table */}
                  <div className="bg-[#f8fbfc] border border-[#ebf2f5] p-5 sm:p-6 space-y-3.5 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="text-gray-500">Student Name</span>
                      <span className="font-medium text-[#0B213F] text-right">{name}</span>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
                      <span className="text-gray-500">Email</span>
                      <span className="font-medium text-[#0B213F] text-right break-all">{email}</span>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
                      <span className="text-gray-500">Phone Number</span>
                      <span className="font-medium text-[#0B213F] text-right">{phone}</span>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
                      <span className="text-gray-500">Location & Background</span>
                      <span className="font-medium text-[#0B213F] text-right">
                        {county} · {studyLevel}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-[#ebf2f5] pt-3">
                      <span className="text-gray-500">Programme</span>
                      <span className="font-medium text-[#0B213F] text-right">{courseName}</span>
                    </div>
                    <div className="flex justify-between items-baseline gap-4 border-t border-[#ebf2f5] pt-4">
                      <span className="text-base font-medium text-[#0B213F]">Total Payable</span>
                      <span className="text-xl font-semibold text-[#009698]">
                        KES {coursePrice.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {lightweightMode && (
                    <div className="p-4 rounded bg-[#f8fbfc] border border-[#ebf2f5] text-sm text-gray-600">
                      This is a practical skills training programme. We prepare you with hands-on EHR workflows and portfolio samples rather than guaranteed agency placement.
                    </div>
                  )}

                  {/* Payment Channel Box */}
                  <div className="p-5 rounded border border-[#ebf2f5] flex items-start gap-4">
                    <div className="w-10 h-10 rounded bg-[#009698]/10 text-[#009698] flex items-center justify-center shrink-0">
                      <MaterialIcon name="payments" className="text-xl" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base font-medium text-[#0B213F]">
                        Pay with M-Pesa or Debit/Credit Card
                      </h3>
                      <p className="text-sm text-gray-500 leading-relaxed">
                        Clicking below redirects you to Paystack&apos;s checkout where you can trigger an instant M-Pesa STK push or pay by Visa / Mastercard.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <KinfieldButton
                      type="submit"
                      disabled={isSubmitting}
                      label={
                        isSubmitting
                          ? "Redirecting to Paystack..."
                          : `Pay KES ${coursePrice.toLocaleString()}`
                      }
                      icon={isSubmitting ? undefined : "lock"}
                      iconPosition="left"
                      variant="primary"
                      size="lg"
                      className="w-full min-h-[48px]"
                    />

                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleBackToDetails}
                      className="w-full min-h-[48px] px-6 py-3 rounded border border-[#ebf2f5] bg-white hover:bg-[#f8fbfc] text-base font-medium text-[#0B213F] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009698] disabled:opacity-50"
                    >
                      ← Edit Student Details
                    </button>
                  </div>

                  <p className="text-center text-sm text-gray-500">
                    Need help or installment options?{" "}
                    <Link href="/contact" className="text-[#009698] hover:underline font-medium">
                      Contact Admissions
                    </Link>
                  </p>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <KinfieldFooter />
    </div>
  )
}
