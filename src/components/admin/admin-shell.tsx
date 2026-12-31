"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Users01,
  RefreshCw01,
  LogOut01,
  BarChartSquare02,
  Shield01,
  Settings01,
  CheckCircle,
  Mail01,
  Menu01,
  X,
  LinkExternal01,
} from "@untitledui/icons"
import { NavItemBase } from "@/components/application/app-navigation/base-components/nav-item"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"

interface AdminShellProps {
  title: string
  subtitle?: string
  headerActions?: React.ReactNode
  children: React.ReactNode
  maxWidthClass?: string
}

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { label: "Student Enrollments", href: "/admin/dashboard", icon: Users01 },
      { label: "Analytics & Reports", href: "/admin/analytics", icon: BarChartSquare02 },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Transaction History", href: "/admin/transactions", icon: RefreshCw01 },
      { label: "Contact Inquiries", href: "/admin/inquiries", icon: Mail01 },
      { label: "Student Reviews", href: "/admin/testimonials", icon: CheckCircle },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Site & Course Settings", href: "/admin/settings", icon: Settings01 },
      { label: "Admin Users", href: "/admin/users", icon: Shield01 },
    ],
  },
]

export function AdminShell({
  title,
  subtitle,
  headerActions,
  children,
  maxWidthClass = "",
}: AdminShellProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await fetch("/api/admin/logout", { method: "POST" })
    } catch (err) {
      console.error("Logout failed:", err)
    } finally {
      setIsLoggingOut(false)
      setLogoutConfirmOpen(false)
      router.push("/admin")
      router.refresh()
    }
  }

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full py-5 px-4">
      <div className="space-y-6">
        {/* Brand Header with Real MedAssist Logo */}
        <div className="flex items-center justify-between px-2">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <img
              src="/logo.svg"
              alt="MedAssist Academy"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
            className="md:hidden p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-secondary cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav aria-label="Admin Navigation" className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-0.5">
              <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-widest px-2.5 pb-1">
                {group.label}
              </p>
              {group.items.map((item) => (
                <NavItemBase
                  key={item.href}
                  href={item.href}
                  type="link"
                  icon={item.icon}
                  current={pathname === item.href}
                  onClick={() => setMobileNavOpen(false)}
                >
                  {item.label}
                </NavItemBase>
              ))}
            </div>
          ))}
        </nav>
      </div>

      {/* Footer Actions */}
      <div className="pt-4 border-t border-border-secondary space-y-1">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors"
        >
          <LinkExternal01 className="size-4 text-text-tertiary" />
          <span>View Live Site</span>
        </a>
        <NavItemBase
          type="link"
          href="#"
          icon={LogOut01}
          onClick={(e) => {
            e.preventDefault()
            setMobileNavOpen(false)
            setLogoutConfirmOpen(true)
          }}
        >
          Sign out
        </NavItemBase>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-bg-secondary text-text-primary flex font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-bg-primary border-r border-border-secondary flex-col flex-shrink-0 sticky top-0 h-screen overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#061527]/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-bg-primary border-r border-border-secondary h-full overflow-y-auto shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-bg-primary border-b border-border-secondary px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg border border-border-secondary text-text-primary hover:bg-bg-secondary cursor-pointer"
            >
              <Menu01 className="size-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-text-primary truncate">{title}</h1>
              {subtitle && (
                <p className="text-xs text-text-tertiary truncate">{subtitle}</p>
              )}
            </div>
          </div>

          {headerActions && (
            <div className="flex flex-wrap items-center gap-2">{headerActions}</div>
          )}
        </header>

        <main className={`flex-1 p-4 sm:p-6 w-full space-y-5 ${maxWidthClass ? `${maxWidthClass} mx-auto` : ""}`}>
          {children}
        </main>
      </div>

      <ConfirmDialog
        open={logoutConfirmOpen}
        title="Sign out of Admin Console?"
        description="You will need to sign in again to manage enrollments, transactions, reviews, and site settings."
        confirmLabel="Yes, Sign Out"
        cancelLabel="Stay Signed In"
        tone="default"
        icon="logout"
        isLoading={isLoggingOut}
        onConfirm={handleLogout}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </div>
  )
}
