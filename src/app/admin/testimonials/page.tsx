"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter, usePathname } from "next/navigation"
import {
  Users01,
  RefreshCw01,
  LogOut01,
  BarChartSquare02,
  Shield01,
  Settings01,
  CheckCircle,
  XCircle,
  Trash01,
} from "@untitledui/icons"
import { Button } from "@/components/base/buttons/button"
import { Badge } from "@/components/base/badges/badges"
import { NavItemBase } from "@/components/application/app-navigation/base-components/nav-item"
import { Testimonial } from "@/types"

export default function AdminTestimonialsPage() {
  const router = useRouter()
  const pathname = usePathname()
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchTestimonials = useCallback(async () => {
    setIsLoading(true)
    setError("")
    try {
      const res = await fetch("/api/admin/testimonials")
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

  const navItems = [
    { label: "Student Enrollments", href: "/admin/dashboard", icon: Users01 },
    { label: "Student Reviews", href: "/admin/testimonials", icon: CheckCircle },
    { label: "Transaction History", href: "/admin/transactions", icon: RefreshCw01 },
    { label: "Analytics & Reports", href: "/admin/analytics", icon: BarChartSquare02 },
    { label: "Admin Users", href: "/admin/users", icon: Shield01 },
    { label: "Site Settings", href: "/admin/settings", icon: Settings01 },
  ]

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
              <NavItemBase key={item.href} href={item.href} type="link" icon={item.icon} current={pathname === item.href}>
                {item.label}
              </NavItemBase>
            ))}
          </nav>
        </div>

        <NavItemBase type="link" href="#" icon={LogOut01} onClick={(e) => { e.preventDefault(); router.push("/admin") }}>
          Sign out
        </NavItemBase>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-bg-primary border-b border-border-secondary px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-text-primary">Student Reviews Moderation</h1>
            <p className="text-xs text-text-tertiary">Approve, reject, or manage public student testimonials</p>
          </div>
          <div className="flex items-center gap-3">
            <Button color="secondary" size="sm" iconLeading={RefreshCw01} disabled={isLoading} onClick={fetchTestimonials}>
              Refresh
            </Button>
            <a
              href="/feedback"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs bg-[#e6f6f6] text-[#008282] px-3 py-1.5 rounded-lg font-semibold hover:bg-[#d0f0f0] transition-colors"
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
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-200 p-8">
              <p className="text-sm font-semibold text-gray-800">No student reviews submitted yet</p>
              <p className="text-xs text-gray-500 mt-1">
                Reviews submitted through <code className="bg-gray-100 px-1 py-0.5 rounded">/feedback</code> will appear here for approval.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className={`bg-white rounded-2xl p-5 border shadow-2xs flex flex-col justify-between ${
                    t.is_approved ? "border-[#00A3A3]/40" : "border-gray-200 opacity-90"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-gray-900">{t.name}</span>
                        <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-medium">
                          {t.cohort}
                        </span>
                      </div>
                      <Badge color={t.is_approved ? "success" : "warning"} type="pill-color" size="sm">
                        {t.is_approved ? "Live on Website" : "Pending Review"}
                      </Badge>
                    </div>

                    <div className="text-amber-400 text-sm mb-2">
                      {"★".repeat(t.rating)}
                      {"☆".repeat(5 - t.rating)}
                    </div>

                    <p className="text-xs font-medium text-gray-500 mb-2">{t.role}</p>

                    <p className="text-xs md:text-sm text-gray-700 leading-relaxed italic bg-gray-50 p-3 rounded-xl">
                      "{t.review}"
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                    <span className="text-[11px] text-gray-400">
                      {t.created_at ? new Date(t.created_at).toLocaleDateString() : ""}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        color={t.is_approved ? "secondary" : "primary"}
                        onClick={() => t.id && toggleApproval(t.id, t.is_approved)}
                      >
                        {t.is_approved ? "Unpublish" : "✓ Approve & Publish"}
                      </Button>
                      <button
                        type="button"
                        onClick={() => t.id && handleDelete(t.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg transition-colors"
                        aria-label="Delete review"
                      >
                        <Trash01 className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
