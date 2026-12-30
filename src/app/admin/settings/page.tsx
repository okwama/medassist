"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  BarChartSquare02,
  CheckCircle,
  LogOut01,
  RefreshCw01,
  Settings01,
  Shield01,
  Users01,
  AlertCircle,
  Upload01,
  Trash01,
} from "@untitledui/icons"
import { Button } from "@/components/base/buttons/button"
import { NavItemBase } from "@/components/application/app-navigation/base-components/nav-item"
import {
  DEFAULT_HERO_IMAGE,
  invalidatePublicSettingsCache,
} from "@/hooks/use-public-settings"

export default function AdminSettingsPage() {
  const router = useRouter()
  const pathname = usePathname()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [cohortName, setCohortName] = useState("Cohort 2")
  const [coursePrice, setCoursePrice] = useState("8000")
  const [courseName, setCourseName] = useState("Medical Virtual Assistant Programme")
  const [courseStartDate, setCourseStartDate] = useState("April 2027")
  const [courseDuration, setCourseDuration] = useState("6 Weeks · Sat & Sun")
  const [whatsappGroupLink, setWhatsappGroupLink] = useState("")
  const [heroImageUrl, setHeroImageUrl] = useState("")
  const [lightweightMode, setLightweightMode] = useState(false)

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploadingHero, setIsUploadingHero] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    const loadSettings = async () => {
      setIsLoading(true)
      try {
        const res = await fetch("/api/admin/settings", { cache: "no-store" })
        if (!res.ok) {
          if (res.status === 401) {
            router.push("/admin")
            return
          }
          throw new Error("Failed to load course settings")
        }

        const data = await res.json()
        const s = data.settings || {}
        setCohortName(s.cohort_name || "Cohort 2")
        setCoursePrice(s.course_price || "8000")
        setCourseName(s.course_name || "Medical Virtual Assistant Programme")
        setCourseStartDate(s.course_start_date || "April 2027")
        setCourseDuration(s.course_duration || "6 Weeks · Sat & Sun")
        setHeroImageUrl(s.hero_image_url || "")
        const rawWa = s.whatsapp_group_link ?? ""
        setWhatsappGroupLink(rawWa === "https://chat.whatsapp.com/mock" ? "" : rawWa)
        setLightweightMode(String(s.lightweight_mode ?? "false") === "true")
      } catch (err: any) {
        setError(err.message || "Unable to load settings.")
      } finally {
        setIsLoading(false)
      }
    }

    loadSettings()
  }, [router])

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" })
      router.push("/admin")
      router.refresh()
    } catch (err) {
      console.error("Logout failed:", err)
    }
  }

  const persistHeroImageUrl = async (nextUrl: string) => {
    const saveRes = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ onlyHeroImage: true, heroImageUrl: nextUrl }),
    })
    const saveData = await saveRes.json()
    if (!saveRes.ok) {
      throw new Error(saveData?.error || "Failed to save hero image setting.")
    }
    setHeroImageUrl(nextUrl)
    invalidatePublicSettingsCache()
  }

  const handleHeroFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WebP, or AVIF).")
      return
    }

    setIsUploadingHero(true)
    setMessage("")
    setError("")

    try {
      let uploadedSecureUrl = ""

      // Step 1: Try signed direct browser-to-Cloudinary upload (supports large DSLR images)
      const sigRes = await fetch("/api/admin/upload/cloudinary", { cache: "no-store" })
      const sigData = await sigRes.json()
      if (!sigRes.ok) {
        throw new Error(sigData?.error || "Cloudinary credentials are not configured.")
      }

      try {
        const directForm = new FormData()
        directForm.append("file", file)
        directForm.append("api_key", sigData.apiKey)
        directForm.append("timestamp", String(sigData.timestamp))
        directForm.append("folder", sigData.folder)
        directForm.append("signature", sigData.signature)

        const cloudRes = await fetch(
          `https://api.cloudinary.com/v1_1/${sigData.cloudName}/image/upload`,
          { method: "POST", body: directForm }
        )
        const cloudJson = await cloudRes.json()
        if (!cloudRes.ok || !cloudJson.secure_url) {
          throw new Error(cloudJson?.error?.message || "Direct Cloudinary upload failed")
        }
        uploadedSecureUrl = cloudJson.secure_url
      } catch {
        // Fallback: server-proxied Cloudinary upload
        const fallbackForm = new FormData()
        fallbackForm.append("file", file)
        const proxyRes = await fetch("/api/admin/upload/cloudinary", {
          method: "POST",
          body: fallbackForm,
        })
        const proxyJson = await proxyRes.json()
        if (!proxyRes.ok || !proxyJson.secure_url) {
          throw new Error(proxyJson?.error || "Failed to upload image to Cloudinary.")
        }
        uploadedSecureUrl = proxyJson.secure_url
      }

      await persistHeroImageUrl(uploadedSecureUrl)
      setMessage("Hero image uploaded to Cloudinary and live on the Homepage!")
    } catch (err: any) {
      setError(err.message || "Failed to upload hero image.")
    } finally {
      setIsUploadingHero(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleResetHeroToDefault = async () => {
    setIsUploadingHero(true)
    setMessage("")
    setError("")
    try {
      await persistHeroImageUrl("")
      setMessage("Homepage hero reverted to the default graduate cover (/hero-graduate.jpg).")
    } catch (err: any) {
      setError(err.message || "Failed to reset hero image.")
    } finally {
      setIsUploadingHero(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setMessage("")
    setError("")

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cohortName: cohortName.trim(),
          coursePrice: Number(coursePrice || 0),
          courseName: courseName.trim(),
          courseStartDate: courseStartDate.trim(),
          courseDuration: courseDuration.trim(),
          whatsappGroupLink: whatsappGroupLink.trim(),
          heroImageUrl: heroImageUrl.trim(),
          lightweightMode,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Failed to save settings")
      }

      invalidatePublicSettingsCache()
      setMessage("Course settings saved! Changes are now live across the website, checkout, receipts, and emails.")
    } catch (err: any) {
      setError(err.message || "Failed to save settings.")
    } finally {
      setIsSaving(false)
    }
  }

  const navItems = [
    { label: "Student Enrollments", href: "/admin/dashboard", icon: Users01 },
    { label: "Student Reviews", href: "/admin/testimonials", icon: CheckCircle },
    { label: "Transaction History", href: "/admin/transactions", icon: RefreshCw01 },
    { label: "Analytics & Reports", href: "/admin/analytics", icon: BarChartSquare02 },
    { label: "Admin Users", href: "/admin/users", icon: Shield01 },
    { label: "Site Settings", href: "/admin/settings", icon: Settings01 },
  ]

  const formattedPreviewPrice = Number(coursePrice || 0).toLocaleString()
  const hasCustomHero = Boolean(heroImageUrl.trim())
  const previewHeroSrc = hasCustomHero ? heroImageUrl.trim() : DEFAULT_HERO_IMAGE

  return (
    <div className="min-h-screen bg-bg-secondary text-text-primary flex font-sans">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 bg-bg-primary border-r border-border-secondary flex-col justify-between py-5 px-4 flex-shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2">
            <div className="size-8 rounded-lg bg-utility-brand-50 flex items-center justify-center">
              <span className="text-[#00A3A3] font-black text-sm">M</span>
            </div>
            <div>
              <p className="text-sm font-bold text-text-primary leading-none">MedAssist</p>
              <p className="text-[10px] text-text-tertiary">Academy Admin</p>
            </div>
          </div>

          <nav className="space-y-0.5">
            <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-widest px-2 pb-1">Menu</p>
            {navItems.map((item) => (
              <NavItemBase
                key={item.href}
                href={item.href}
                type="link"
                icon={item.icon}
                current={pathname === item.href}
              >
                {item.label}
              </NavItemBase>
            ))}
          </nav>
        </div>

        <NavItemBase
          type="link"
          href="#"
          icon={LogOut01}
          onClick={(e) => {
            e.preventDefault()
            handleLogout()
          }}
        >
          Sign out
        </NavItemBase>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-bg-primary border-b border-border-secondary px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-sm font-bold text-text-primary">Course &amp; Site Settings</h1>
            <p className="text-xs text-text-tertiary">
              Manage cohort details, tuition, WhatsApp onboarding, and the Homepage Hero image
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button color="secondary" size="sm" onClick={() => router.push("/admin/dashboard")}>
              Back to Enrollments
            </Button>
            <Button color="tertiary" size="sm" iconLeading={LogOut01} onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </header>

        <main className="flex-1 p-5 md:p-8 max-w-4xl mx-auto w-full space-y-6">
          {/* Live Ribbon Preview */}
          <div className="rounded-xl border border-border-secondary bg-[#0B213F] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="size-1.5 bg-[#009698]" aria-hidden="true" />
              <span className="text-gray-200">
                <strong>Live Preview:</strong> {cohortName || "Cohort 2"} starting in{" "}
                {courseStartDate || "April 2027"} · {courseDuration || "6 Weeks · Sat & Sun"}
              </span>
            </div>
            <span className="font-semibold text-[#26c6c8]">Tuition: KES {formattedPreviewPrice}</span>
          </div>

          {message && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 flex items-center gap-2"
            >
              <CheckCircle className="size-4 shrink-0 text-emerald-600" />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 flex items-center gap-2"
            >
              <AlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* ── HOMEPAGE HERO IMAGE (CLOUDINARY OVERRIDE + DEFAULT FALLBACK) ── */}
          <div className="rounded-xl border border-border-secondary bg-bg-primary p-6 md:p-8 shadow-xs space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-text-primary">Homepage Hero Cover Image</h2>
                <p className="text-xs text-text-tertiary mt-0.5">
                  Uses the built-in default cover (<code className="font-mono">/hero-graduate.jpg</code>) unless you upload a custom image to Cloudinary.
                </p>
              </div>
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold ${
                  hasCustomHero
                    ? "bg-teal-50 text-[#007678] border border-teal-200"
                    : "bg-bg-secondary text-text-secondary border border-border-secondary"
                }`}
              >
                {hasCustomHero ? "Custom Cloudinary Image Active" : "Default Hero Image Active"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Live 16:9 Hero Thumbnail Preview */}
              <div className="md:col-span-6 relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border-secondary bg-[#0B213F]">
                <img
                  src={previewHeroSrc}
                  alt="Current Homepage Hero Preview"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#061527]/85 via-[#0B213F]/30 to-transparent flex items-end p-4">
                  <div className="text-white">
                    <p className="text-[11px] text-[#26c6c8] font-medium">
                      {cohortName} starting in {courseStartDate}
                    </p>
                    <p className="text-sm font-semibold leading-tight mt-0.5">
                      Build Future at MedAssist Academy
                    </p>
                  </div>
                </div>
              </div>

              {/* Upload & Reset Controls */}
              <div className="md:col-span-6 space-y-3">
                <input
                  ref={fileInputRef}
                  id="hero-cloudinary-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleHeroFileChange}
                  className="sr-only"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    color="primary"
                    size="sm"
                    iconLeading={Upload01}
                    disabled={isUploadingHero || isLoading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {isUploadingHero ? "Uploading to Cloudinary..." : "Upload Hero Image"}
                  </Button>

                  {hasCustomHero && (
                    <Button
                      type="button"
                      color="secondary"
                      size="sm"
                      iconLeading={Trash01}
                      disabled={isUploadingHero || isLoading}
                      onClick={handleResetHeroToDefault}
                    >
                      Reset to Default
                    </Button>
                  )}
                </div>

                <p className="text-xs text-text-tertiary leading-relaxed">
                  Recommended: landscape high-resolution photo (1920×1080 or wider, JPG/PNG/WebP/AVIF). Uploaded images are hosted on Cloudinary and optimized automatically.
                </p>

                {hasCustomHero && (
                  <p className="text-[11px] font-mono text-text-tertiary truncate" title={heroImageUrl}>
                    URL: {heroImageUrl}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ── COURSE & COHORT SETTINGS FORM ── */}
          <div className="rounded-xl border border-border-secondary bg-bg-primary p-6 md:p-8 shadow-xs">
            {isLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-10 bg-bg-tertiary rounded-lg" />
                <div className="h-10 bg-bg-tertiary rounded-lg" />
                <div className="h-10 bg-bg-tertiary rounded-lg" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h2 className="text-base font-bold text-text-primary">Cohort &amp; Programme Details</h2>
                  <p className="text-xs text-text-tertiary mt-0.5">
                    Displayed on the homepage announcement ribbon, Programs page, Checkout summary, and Official Fee Receipts.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="setting-cohort-name" className="block text-xs font-semibold text-text-primary mb-1.5">
                      Active Cohort Label
                    </label>
                    <input
                      id="setting-cohort-name"
                      name="cohortName"
                      type="text"
                      required
                      placeholder="e.g. Cohort 2"
                      value={cohortName}
                      onChange={(e) => setCohortName(e.target.value)}
                      className="w-full rounded-lg border border-border-secondary bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-[#009698]"
                    />
                  </div>

                  <div>
                    <label htmlFor="setting-start-date" className="block text-xs font-semibold text-text-primary mb-1.5">
                      Cohort Start Date
                    </label>
                    <input
                      id="setting-start-date"
                      name="courseStartDate"
                      type="text"
                      required
                      placeholder="e.g. April 2027"
                      value={courseStartDate}
                      onChange={(e) => setCourseStartDate(e.target.value)}
                      className="w-full rounded-lg border border-border-secondary bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-[#009698]"
                    />
                  </div>

                  <div>
                    <label htmlFor="setting-course-name" className="block text-xs font-semibold text-text-primary mb-1.5">
                      Programme Title
                    </label>
                    <input
                      id="setting-course-name"
                      name="courseName"
                      type="text"
                      required
                      placeholder="Medical Virtual Assistant Programme"
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                      className="w-full rounded-lg border border-border-secondary bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-[#009698]"
                    />
                  </div>

                  <div>
                    <label htmlFor="setting-duration" className="block text-xs font-semibold text-text-primary mb-1.5">
                      Duration &amp; Schedule
                    </label>
                    <input
                      id="setting-duration"
                      name="courseDuration"
                      type="text"
                      required
                      placeholder="6 Weeks · Sat & Sun"
                      value={courseDuration}
                      onChange={(e) => setCourseDuration(e.target.value)}
                      className="w-full rounded-lg border border-border-secondary bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-[#009698]"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-border-secondary">
                  <h2 className="text-base font-bold text-text-primary">Tuition &amp; Post-Payment Onboarding</h2>
                  <p className="text-xs text-text-tertiary mt-0.5">
                    Controls the exact KES amount charged on Paystack and the official WhatsApp group link revealed after verified payment.
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="setting-price" className="block text-xs font-semibold text-text-primary mb-1.5">
                      Course Price (KES)
                    </label>
                    <input
                      id="setting-price"
                      name="coursePrice"
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={coursePrice}
                      onChange={(e) => setCoursePrice(e.target.value)}
                      className="w-full rounded-lg border border-border-secondary bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-[#009698]"
                    />
                  </div>

                  <div>
                    <label htmlFor="setting-whatsapp" className="block text-xs font-semibold text-text-primary mb-1.5">
                      Official Cohort WhatsApp Group Link
                    </label>
                    <input
                      id="setting-whatsapp"
                      name="whatsappGroupLink"
                      type="text"
                      placeholder="https://chat.whatsapp.com/..."
                      value={whatsappGroupLink}
                      onChange={(e) => setWhatsappGroupLink(e.target.value)}
                      className="w-full rounded-lg border border-border-secondary bg-bg-secondary px-3.5 py-2.5 text-sm text-text-primary outline-none focus:border-[#009698]"
                    />
                    <p className="text-[11px] text-text-tertiary mt-1">
                      Leave blank if the invite link is not ready yet (students will see an email onboarding notice instead).
                    </p>
                  </div>
                </div>

                <label className="flex items-center gap-3 rounded-lg border border-border-secondary bg-bg-secondary px-4 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lightweightMode}
                    onChange={(e) => setLightweightMode(e.target.checked)}
                    className="size-4 rounded border-border-secondary text-[#009698] focus:ring-[#009698]"
                  />
                  <span className="text-xs font-medium text-text-primary">
                    Display training-first disclaimer on Checkout (clarifies no guaranteed job/agency placement)
                  </span>
                </label>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="rounded-lg bg-[#009698] hover:bg-[#0B213F] px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSaving ? "Saving Settings..." : "Save Course Settings"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
