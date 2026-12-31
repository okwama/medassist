"use client"

import { useEffect, useState, useCallback, useRef, useId } from "react"
import { useRouter, usePathname } from "next/navigation"
import {
  Users01,
  RefreshCw01,
  LogOut01,
  BarChartSquare02,
  Shield01,
  Settings01,
  CheckCircle,
  Trash01,
  Plus,
  Edit01,
  Upload01,
  X,
} from "@untitledui/icons"
import { Button } from "@/components/base/buttons/button"
import { Badge } from "@/components/base/badges/badges"
import { NavItemBase } from "@/components/application/app-navigation/base-components/nav-item"
import { Testimonial } from "@/types"

const DEFAULT_AVATAR = encodeURI("/—Pngtree—user avatar placeholder.png")

interface EditorState {
  id?: number
  name: string
  cohort: string
  role: string
  rating: number
  review: string
  avatar_url: string
  is_approved: boolean
}

const EMPTY_EDITOR: EditorState = {
  name: "",
  cohort: "Cohort 1",
  role: "Graduate · Certified Medical Virtual Assistant",
  rating: 5,
  review: "",
  avatar_url: "",
  is_approved: true,
}

export default function AdminTestimonialsPage() {
  const router = useRouter()
  const pathname = usePathname()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dialogTitleId = useId()

  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  // Add / Edit modal state
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [modalError, setModalError] = useState("")

  const fetchTestimonials = useCallback(async () => {
    setIsLoading(true)
    setError("")
    try {
      const res = await fetch("/api/admin/testimonials", { cache: "no-store" })
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/admin")
          return
        }
        throw new Error("Failed to load testimonials")
      }
      const data = await res.json()
      setTestimonials(data.testimonials || [])
    } catch (err: any) {
      setError(err.message || "Could not fetch testimonials")
    } finally {
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => {
    fetchTestimonials()
  }, [fetchTestimonials])

  // Sync native <dialog> open/close state
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (editor) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [editor])

  // Close event + Safari light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const onClose = () => {
      dialog.returnValue = ""
      setEditor(null)
      setModalError("")
    }
    dialog.addEventListener("close", onClose)

    let cleanupLightDismiss: (() => void) | undefined
    if (typeof HTMLDialogElement !== "undefined" && !("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect()
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
      }
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e)
      }
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close()
      }
      dialog.addEventListener("pointerdown", onDown)
      dialog.addEventListener("pointerup", onUp)
      cleanupLightDismiss = () => {
        dialog.removeEventListener("pointerdown", onDown)
        dialog.removeEventListener("pointerup", onUp)
      }
    }

    return () => {
      dialog.removeEventListener("close", onClose)
      cleanupLightDismiss?.()
    }
  }, [])

  const openCreateModal = () => {
    setModalError("")
    setEditor({ ...EMPTY_EDITOR })
  }

  const openEditModal = (t: Testimonial) => {
    setModalError("")
    setEditor({
      id: t.id,
      name: t.name,
      cohort: t.cohort || "Cohort 1",
      role: t.role || "",
      rating: t.rating || 5,
      review: t.review || "",
      avatar_url: t.avatar_url || "",
      is_approved: Boolean(t.is_approved),
    })
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !editor) return
    if (!file.type.startsWith("image/")) {
      setModalError("Please choose a valid image file (JPG, PNG, WebP, or AVIF).")
      return
    }

    setIsUploadingAvatar(true)
    setModalError("")
    try {
      let secureUrl = ""
      const sigRes = await fetch("/api/admin/upload/cloudinary?folder=testimonials", {
        cache: "no-store",
      })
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
        secureUrl = cloudJson.secure_url
      } catch {
        const proxyForm = new FormData()
        proxyForm.append("file", file)
        proxyForm.append("folder", "testimonials")
        const proxyRes = await fetch("/api/admin/upload/cloudinary", {
          method: "POST",
          body: proxyForm,
        })
        const proxyJson = await proxyRes.json()
        if (!proxyRes.ok || !proxyJson.secure_url) {
          throw new Error(proxyJson?.error || "Failed to upload avatar to Cloudinary.")
        }
        secureUrl = proxyJson.secure_url
      }

      setEditor((prev) => (prev ? { ...prev, avatar_url: secureUrl } : prev))
    } catch (err: any) {
      setModalError(err.message || "Avatar upload failed.")
    } finally {
      setIsUploadingAvatar(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editor || isSaving) return
    setModalError("")

    if (!editor.name.trim() || !editor.review.trim()) {
      setModalError("Student name and review quote are required.")
      return
    }

    setIsSaving(true)
    try {
      const isEdit = Boolean(editor.id)
      const res = await fetch("/api/admin/testimonials", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editor),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Failed to save testimonial.")
      }

      setEditor(null)
      await fetchTestimonials()
    } catch (err: any) {
      setModalError(err.message || "Unable to save testimonial.")
    } finally {
      setIsSaving(false)
    }
  }

  const toggleApproval = async (id: number, currentApproved: boolean) => {
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, is_approved: !currentApproved }),
      })
      if (res.ok) {
        setTestimonials((prev) =>
          prev.map((t) => (t.id === id ? { ...t, is_approved: !currentApproved } : t))
        )
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this testimonial?")) return
    try {
      const res = await fetch(`/api/admin/testimonials?id=${id}`, {
        method: "DELETE",
      })
      if (res.ok) {
        setTestimonials((prev) => prev.filter((t) => t.id !== id))
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" })
      router.push("/admin")
      router.refresh()
    } catch (err) {
      console.error("Logout failed:", err)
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

  const approvedCount = testimonials.filter((t) => t.is_approved).length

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
            <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-widest px-2 pb-1">
              Menu
            </p>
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

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-bg-primary border-b border-border-secondary px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-text-primary">Student Reviews Moderation</h1>
            <p className="text-xs text-text-tertiary">
              {approvedCount} published on Homepage · Approve, edit, or add student testimonials
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button color="primary" size="sm" iconLeading={Plus} onClick={openCreateModal}>
              Add Testimonial
            </Button>
            <Button
              color="secondary"
              size="sm"
              iconLeading={RefreshCw01}
              disabled={isLoading}
              onClick={fetchTestimonials}
            >
              Refresh
            </Button>
            <a
              href="/feedback"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs bg-[#e6f6f6] text-[#008282] px-3 py-2 rounded-lg font-semibold hover:bg-[#d0f0f0] transition-colors"
            >
              Public Form ↗
            </a>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-6xl mx-auto w-full space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="text-center py-20 text-gray-500">Loading reviews...</div>
          ) : testimonials.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-200 p-8 space-y-3">
              <p className="text-sm font-semibold text-gray-800">No student reviews submitted yet</p>
              <p className="text-xs text-gray-500">
                Reviews submitted through <code className="bg-gray-100 px-1 py-0.5 rounded">/feedback</code>{" "}
                or added manually will appear here.
              </p>
              <div className="pt-2">
                <Button color="primary" size="sm" iconLeading={Plus} onClick={openCreateModal}>
                  Add First Testimonial
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {testimonials.map((t) => {
                const avatarSrc = t.avatar_url?.trim() || DEFAULT_AVATAR
                const isDefaultAvatar = avatarSrc === DEFAULT_AVATAR

                return (
                  <div
                    key={t.id}
                    className={`bg-white rounded-xl p-5 border shadow-2xs flex flex-col justify-between ${
                      t.is_approved ? "border-[#009698]/40" : "border-gray-200 opacity-95"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#f8fbfc] border border-[#ebf2f5] shrink-0">
                            <img
                              src={avatarSrc}
                              alt={t.name}
                              className={`w-full h-full ${isDefaultAvatar ? "object-contain p-1" : "object-cover"}`}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sm text-gray-900 truncate">{t.name}</span>
                              <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">
                                {t.cohort}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 truncate mt-0.5">{t.role}</p>
                          </div>
                        </div>

                        <Badge color={t.is_approved ? "success" : "warning"} type="pill-color" size="sm">
                          {t.is_approved ? "Live on Site" : "Pending"}
                        </Badge>
                      </div>

                      <div className="text-amber-400 text-sm mb-2">
                        {"★".repeat(t.rating)}
                        {"☆".repeat(5 - t.rating)}
                      </div>

                      <p className="text-xs md:text-sm text-gray-700 leading-relaxed italic bg-gray-50 p-3.5 rounded-lg border border-gray-100">
                        &ldquo;{t.review}&rdquo;
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-4 mt-4 border-t border-gray-100">
                      <span className="text-[11px] text-gray-400">
                        {t.created_at ? new Date(t.created_at).toLocaleDateString() : ""}
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          size="xs"
                          color="secondary"
                          iconLeading={Edit01}
                          onClick={() => openEditModal(t)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="xs"
                          color={t.is_approved ? "secondary" : "primary"}
                          onClick={() => t.id && toggleApproval(t.id, t.is_approved)}
                        >
                          {t.is_approved ? "Unpublish" : "✓ Approve"}
                        </Button>
                        <button
                          type="button"
                          onClick={() => t.id && handleDelete(t.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                          aria-label="Delete review"
                        >
                          <Trash01 className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </main>
      </div>

      {/* Native <dialog> Add / Edit Testimonial Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby={dialogTitleId}
        {...({ closedby: "any" } as any)}
        className="m-auto w-[calc(100%-1.5rem)] max-w-[560px] max-h-[92vh] rounded-xl border border-border-secondary bg-white p-0 text-[#0B213F] shadow-2xl open:flex open:flex-col"
      >
        {editor && (
          <>
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-secondary">
              <h1 id={dialogTitleId} className="text-base font-bold text-[#0B213F]">
                {editor.id ? "Edit Student Testimonial" : "Add New Testimonial"}
              </h1>
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </form>
            </div>

            <form onSubmit={handleSaveEditor} className="overflow-y-auto p-6 space-y-5">
              {modalError && (
                <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {modalError}
                </div>
              )}

              {/* Student Avatar Upload via Cloudinary */}
              <div className="flex items-center gap-4 p-4 rounded-lg bg-[#f8fbfc] border border-[#ebf2f5]">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border border-[#ebf2f5] shrink-0">
                  <img
                    src={editor.avatar_url || DEFAULT_AVATAR}
                    alt="Student avatar preview"
                    className={`w-full h-full ${editor.avatar_url ? "object-cover" : "object-contain p-1.5"}`}
                  />
                </div>
                <div className="space-y-2 flex-1">
                  <p className="text-xs font-semibold text-[#0B213F]">Student Photo (Optional)</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleAvatarUpload}
                    className="sr-only"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="xs"
                      color="secondary"
                      iconLeading={Upload01}
                      disabled={isUploadingAvatar}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {isUploadingAvatar ? "Uploading..." : "Upload Photo"}
                    </Button>
                    {editor.avatar_url && (
                      <Button
                        type="button"
                        size="xs"
                        color="tertiary"
                        onClick={() => setEditor({ ...editor, avatar_url: "" })}
                      >
                        Remove Photo
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="t-name" className="block text-xs font-semibold text-[#0B213F] mb-1">
                    Student Name *
                  </label>
                  <input
                    id="t-name"
                    type="text"
                    required
                    value={editor.name}
                    onChange={(e) => setEditor({ ...editor, name: e.target.value })}
                    placeholder="e.g. Faith Mwangi"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#009698]"
                  />
                </div>

                <div>
                  <label htmlFor="t-cohort" className="block text-xs font-semibold text-[#0B213F] mb-1">
                    Cohort
                  </label>
                  <input
                    id="t-cohort"
                    type="text"
                    value={editor.cohort}
                    onChange={(e) => setEditor({ ...editor, cohort: e.target.value })}
                    placeholder="e.g. Cohort 1"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#009698]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="t-role" className="block text-xs font-semibold text-[#0B213F] mb-1">
                    Title / Background
                  </label>
                  <input
                    id="t-role"
                    type="text"
                    value={editor.role}
                    onChange={(e) => setEditor({ ...editor, role: e.target.value })}
                    placeholder="e.g. Graduate · Remote Medical VA"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#009698]"
                  />
                </div>

                <div>
                  <label htmlFor="t-rating" className="block text-xs font-semibold text-[#0B213F] mb-1">
                    Rating
                  </label>
                  <select
                    id="t-rating"
                    value={editor.rating}
                    onChange={(e) => setEditor({ ...editor, rating: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white outline-none focus:border-[#009698]"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="t-review" className="block text-xs font-semibold text-[#0B213F] mb-1">
                  Testimonial Quote *
                </label>
                <textarea
                  id="t-review"
                  rows={4}
                  required
                  value={editor.review}
                  onChange={(e) => setEditor({ ...editor, review: e.target.value })}
                  placeholder="Write the student's testimonial..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#009698]"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs font-medium text-[#0B213F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editor.is_approved}
                  onChange={(e) => setEditor({ ...editor, is_approved: e.target.checked })}
                  className="size-4 rounded border-gray-300 text-[#009698] focus:ring-[#009698]"
                />
                <span>Approve &amp; publish immediately on the Homepage</span>
              </label>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-gray-100">
                <Button type="button" color="secondary" size="sm" onClick={() => setEditor(null)}>
                  Cancel
                </Button>
                <Button type="submit" color="primary" size="sm" disabled={isSaving || isUploadingAvatar}>
                  {isSaving ? "Saving..." : editor.id ? "Save Changes" : "Save Testimonial"}
                </Button>
              </div>
            </form>
          </>
        )}
      </dialog>
    </div>
  )
}
