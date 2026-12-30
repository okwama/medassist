"use client"

import { useEffect, useState, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import {
  Users01,
  RefreshCw01,
  LogOut01,
  SearchMd,
  AlertCircle,
  BarChartSquare02,
  Shield01,
  Settings01,
  CheckCircle,
} from '@untitledui/icons'
import { Button } from '@/components/base/buttons/button'
import { Input } from '@/components/base/input/input'
import { Badge } from '@/components/base/badges/badges'
import { NavItemBase } from '@/components/application/app-navigation/base-components/nav-item'
import { ReceiptModal } from '@/components/receipt/receipt-modal'
import { formatOfficialReceiptNo } from '@/lib/receipt'

interface Payment {
  id: number
  reference: string
  name: string
  email: string
  phone: string
  county: string
  study_level: string
  referral: string
  course: string
  amount: number
  status: 'pending' | 'success' | 'failed'
  receipt_number?: string
  created_at: string
  paid_at?: string
}

interface Stats {
  total: number
  paid: number
  pending: number
  failed: number
  revenue: number
}

/* ─── Small reusable pieces ──────────────────────────────────────── */

function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div className="bg-bg-primary border border-border-secondary rounded-xl p-5 flex flex-col gap-2 shadow-xs">
      <span className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">{label}</span>
      <span className={`text-2xl font-bold ${accent ? 'text-[#00A3A3]' : 'text-text-primary'}`}>{value}</span>
    </div>
  )
}

function StatusBadge({ status }: { status: Payment['status'] }) {
  if (status === 'success') return <Badge color="success" type="pill-color" size="sm">Confirmed</Badge>
  if (status === 'pending') return <Badge color="warning" type="pill-color" size="sm">Pending</Badge>
  return <Badge color="error" type="pill-color" size="sm">Failed</Badge>
}

/* ─── Skeleton loader rows ───────────────────────────────────────── */
function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <tr key={i} className="border-b border-border-secondary animate-pulse">
          <td className="px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="size-8 rounded-full bg-bg-tertiary shrink-0" />
              <div className="space-y-1.5">
                <div className="h-3 w-28 bg-bg-tertiary rounded" />
                <div className="h-2.5 w-20 bg-bg-tertiary rounded" />
              </div>
            </div>
          </td>
          {[80, 64, 72, 48, 56, 40, 32].map((w, j) => (
            <td key={j} className="px-5 py-4">
              <div className={`h-3 w-${w === 32 ? '8' : w === 40 ? '10' : w === 48 ? '12' : w === 56 ? '14' : w === 64 ? '16' : w === 72 ? '18' : '20'} bg-bg-tertiary rounded`} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

/* ─── Empty state ────────────────────────────────────────────────── */
function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <tr>
      <td colSpan={8}>
        <div className="p-14 flex flex-col items-center justify-center gap-3 text-center">
          <div className="size-12 rounded-xl bg-utility-brand-50 flex items-center justify-center">
            <Users01 className="size-6 text-[#00A3A3]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">
              {filtered ? 'No matching records' : 'No enrollments yet'}
            </p>
            <p className="text-xs text-text-tertiary mt-1">
              {filtered
                ? 'Try adjusting your search or filter.'
                : 'Student enrollment data will appear here once payments come in.'}
            </p>
          </div>
        </div>
      </td>
    </tr>
  )
}

/* ─── Main component ─────────────────────────────────────────────── */
export default function AdminDashboard() {
  const router   = useRouter()
  const pathname = usePathname()

  const [payments, setPayments]             = useState<Payment[]>([])
  const [stats, setStats]                   = useState<Stats>({ total: 0, paid: 0, pending: 0, failed: 0, revenue: 0 })
  const [search, setSearch]                 = useState('')
  const [selectedReceipt, setSelectedReceipt] = useState<Payment | null>(null)
  const [isLoading, setIsLoading]           = useState(true)
  const [error, setError]                   = useState('')
  const [currentPage, setCurrentPage]       = useState(1)
  const [courseSummary, setCourseSummary]   = useState<{
    cohortName: string
    courseStartDate: string
    coursePrice: number
    whatsappConfigured: boolean
  } | null>(null)
  const itemsPerPage = 10

  const fetchPayments = useCallback(async () => {
    setError('')
    setIsLoading(true)
    try {
      const res = await fetch('/api/admin/payments')
      if (!res.ok) {
        if (res.status === 401) { router.push('/admin'); return }
        throw new Error('Failed to load payments')
      }
      const data = await res.json()
      setPayments(data.payments || [])
      setStats(data.stats || { total: 0, paid: 0, pending: 0, failed: 0, revenue: 0 })
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => { fetchPayments() }, [fetchPayments])
  useEffect(() => { setCurrentPage(1) }, [search])
  useEffect(() => {
    fetch('/api/public/settings', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return
        setCourseSummary({
          cohortName: d.cohortName || 'Cohort 2',
          courseStartDate: d.courseStartDate || 'April 2027',
          coursePrice: Number(d.coursePrice || 8000),
          whatsappConfigured:
            Boolean(d.whatsappGroupLink) && !String(d.whatsappGroupLink).includes('chat.whatsapp.com/mock'),
        })
      })
      .catch(() => {})
  }, [])

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' })
      router.push('/admin')
      router.refresh()
    } catch (err) { console.error('Logout failed:', err) }
  }

  const confirmedPayments = payments.filter(p => p.status === 'success')

  const filteredPayments = confirmedPayments.filter(p => {
    const q = search.toLowerCase()
    return (
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.phone.includes(q) ||
      p.reference.toLowerCase().includes(q) ||
      (p.receipt_number && p.receipt_number.toLowerCase().includes(q))
    )
  })

  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage) || 1
  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const navItems = [
    { label: 'Student Enrollments', href: '/admin/dashboard', icon: Users01 },
    { label: 'Student Reviews',      href: '/admin/testimonials', icon: CheckCircle },
    { label: 'Transaction History', href: '/admin/transactions', icon: RefreshCw01 },
    { label: 'Analytics & Reports',  href: '/admin/analytics',  icon: BarChartSquare02 },
    { label: 'Admin Users',          href: '/admin/users',      icon: Shield01 },
    { label: 'Site Settings',        href: '/admin/settings',   icon: Settings01 },
  ]

  return (
    <div className="min-h-screen bg-bg-secondary text-text-primary flex font-sans">

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside className="hidden md:flex w-64 bg-bg-primary border-r border-border-secondary flex-col justify-between py-5 px-4 flex-shrink-0">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5 px-2">
            <div className="size-8 rounded-lg bg-utility-brand-50 flex items-center justify-center">
              <span className="text-[#00A3A3] font-black text-sm">M</span>
            </div>
            <div>
              <p className="text-sm font-bold text-text-primary leading-none">MedAssist</p>
              <p className="text-[10px] text-text-tertiary">Academy Admin</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="space-y-0.5">
            <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-widest px-2 pb-1">Menu</p>
            {navItems.map((item) => (
              <NavItemBase key={item.href} href={item.href} type="link" icon={item.icon} current={pathname === item.href}>
                {item.label}
              </NavItemBase>
            ))}
          </nav>
        </div>

        {/* Footer */}
        <NavItemBase type="link" href="#" icon={LogOut01} onClick={(e) => { e.preventDefault(); handleLogout() }}>
          Sign out
        </NavItemBase>
      </aside>

      {/* ── Main ────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header className="bg-bg-primary border-b border-border-secondary px-6 py-4 flex items-center justify-between">
          <div className="md:hidden flex items-center gap-2">
            <div className="size-7 rounded-lg bg-utility-brand-50 flex items-center justify-center">
              <span className="text-[#00A3A3] font-black text-xs">M</span>
            </div>
            <span className="font-bold text-text-primary text-sm">MedAssist</span>
          </div>
          <div className="hidden md:block">
            <h1 className="text-sm font-bold text-text-primary">Student Enrollments</h1>
            <p className="text-xs text-text-tertiary">Real-time payment & enrollment logs</p>
          </div>
          <div className="flex items-center gap-2">
            <Button color="secondary" size="sm" iconLeading={RefreshCw01} disabled={isLoading} onClick={() => fetchPayments()}>
              Refresh
            </Button>
            <Button color="tertiary" size="sm" iconLeading={LogOut01} onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-5 md:p-6 max-w-6xl mx-auto w-full space-y-5">

          {error && (
            <div className="bg-bg-error-primary border border-utility-red-200 text-utility-red-700 px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Active Course Settings Quick Bar */}
          <div className="bg-bg-primary border border-border-secondary rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs">
              <div>
                <span className="text-text-tertiary">Active Intake: </span>
                <span className="font-bold text-text-primary">
                  {courseSummary ? `${courseSummary.cohortName} · ${courseSummary.courseStartDate}` : 'Cohort 2 · April 2027'}
                </span>
              </div>
              <div>
                <span className="text-text-tertiary">Tuition: </span>
                <span className="font-bold text-[#009698]">
                  KES {courseSummary ? courseSummary.coursePrice.toLocaleString() : '8,000'}
                </span>
              </div>
              <div>
                <span className="text-text-tertiary">WhatsApp Group: </span>
                <span className={`font-semibold ${courseSummary?.whatsappConfigured ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {courseSummary?.whatsappConfigured ? 'Link Active' : 'Not Set'}
                </span>
              </div>
            </div>
            <Button size="xs" color="secondary" iconLeading={Settings01} onClick={() => router.push('/admin/settings')}>
              Edit Course Settings
            </Button>
          </div>

          {/* Stat Cards — show skeletons while loading */}
          <div className="grid grid-cols-2 md:grid-cols-2 gap-4">
            {isLoading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="bg-bg-primary border border-border-secondary rounded-xl p-5 space-y-3 animate-pulse shadow-xs">
                  <div className="h-2.5 w-24 bg-bg-tertiary rounded" />
                  <div className="h-7 w-16 bg-bg-tertiary rounded" />
                </div>
              ))
            ) : (
              <>
                <StatCard label="Total Enrolled Students"  value={confirmedPayments.length} />
                <StatCard label="Confirmed Revenue"   value={`KES ${(Number(stats.revenue) || 0).toLocaleString()}`} accent />
              </>
            )}
          </div>

          {/* Table Card */}
          <div className="bg-bg-primary border border-border-secondary rounded-xl overflow-hidden shadow-xs">

            {/* Card header */}
            <div className="px-5 py-4 border-b border-border-secondary flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-text-primary">Enrolled Students</h2>
                <p className="text-xs text-text-tertiary mt-0.5">Search and view confirmed student enrollments</p>
              </div>
              <div className="w-full sm:w-64">
                <Input
                  size="sm"
                  placeholder="Search name, email, phone, ref…"
                  icon={SearchMd}
                  value={search}
                  onChange={(v) => setSearch(v)}
                  aria-label="Search enrollments"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="bg-bg-secondary text-text-tertiary font-semibold uppercase tracking-wider text-[10px]">
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3">County / Level</th>
                    <th className="px-5 py-3">Date / Ref</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Receipt</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-secondary">
                  {isLoading ? (
                    <SkeletonRows />
                  ) : paginatedPayments.length === 0 ? (
                    <EmptyState filtered={search !== ''} />
                  ) : (
                    paginatedPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-bg-secondary/60 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="size-8 rounded-full bg-utility-brand-50 text-[#00A3A3] flex items-center justify-center font-bold text-xs uppercase select-none shrink-0">
                              {p.name.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-text-primary truncate max-w-[140px]">{p.name}</div>
                              <div className="text-[10px] text-text-tertiary truncate max-w-[140px]">{p.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-text-secondary font-medium">
                          {p.phone}
                          {p.referral && <div className="text-[10px] text-text-tertiary">Via: {p.referral}</div>}
                        </td>
                        <td className="px-5 py-3.5 text-text-secondary">
                          <div>{p.county}</div>
                          <div className="text-[10px] text-text-tertiary">{p.study_level}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="text-text-secondary">{new Date(p.created_at).toLocaleDateString()}</div>
                          <div className="text-[10px] font-mono text-text-tertiary">{p.reference}</div>
                        </td>
                        <td className="px-5 py-3.5 font-bold text-text-primary">
                          KES {p.amount.toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs">
                          <div className="text-[#009698] font-semibold">{formatOfficialReceiptNo(p)}</div>
                          {p.receipt_number && <div className="text-[10px] text-text-tertiary">GW: {p.receipt_number}</div>}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {p.status === 'success' ? (
                            <Button size="xs" color="secondary" onClick={() => setSelectedReceipt(p)}>
                              View Receipt
                            </Button>
                          ) : (
                            <span className="text-text-tertiary">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {!isLoading && totalPages > 1 && (
              <div className="px-5 py-3.5 border-t border-border-secondary flex items-center justify-between text-xs text-text-tertiary font-semibold">
                <Button size="xs" color="secondary" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}>
                  ← Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`size-7 rounded-lg flex items-center justify-center text-xs font-semibold transition cursor-pointer ${
                        currentPage === page ? 'bg-[#00A3A3] text-white' : 'hover:bg-bg-secondary text-text-tertiary'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
                <Button size="xs" color="secondary" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}>
                  Next →
                </Button>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ── Unified A4 Receipt Modal ─────────────────────────────── */}
      <ReceiptModal
        record={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        allowResendEmail
      />
    </div>
  )
}
