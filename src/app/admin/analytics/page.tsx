"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  Users01,
  RefreshCw01,
  TrendUp01,
  Coins02,
  Download01,
} from "@untitledui/icons"
import { AdminShell } from "@/components/admin/admin-shell"
import { Button } from "@/components/base/buttons/button"

interface DayData {
  day: string
  total: number
  confirmed: number
  revenue: number
}

interface CourseData {
  course: string
  total: number
  confirmed: number
}
interface CountyData {
  county: string
  total: number
}
interface ReferralData {
  referral: string
  total: number
}
interface Stats {
  total: number
  paid: number
  pending: number
  failed: number
  revenue: number
}

interface Analytics {
  byDay: DayData[]
  byCourse: CourseData[]
  byCounty: CountyData[]
  byReferral: ReferralData[]
  stats: Stats
}

function formatShortDay(raw: string): string {
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return raw.slice(0, 10)
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function BarChart({
  data,
  valueKey,
  color = "#009698",
  prefix = "",
}: {
  data: DayData[]
  valueKey: "total" | "confirmed" | "revenue"
  color?: string
  prefix?: string
}) {
  const max = Math.max(...data.map((d) => Number(d[valueKey]) || 0), 1)
  return (
    <div className="space-y-2">
      <div className="flex items-end gap-1.5 h-36 w-full pt-4">
        {data.map((d, i) => {
          const val = Number(d[valueKey]) || 0
          const pct = Math.round((val / max) * 100)
          const label = formatShortDay(d.day)
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative h-full justify-end">
              <div className="absolute bottom-full mb-1 bg-[#0B213F] text-white text-[10px] px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition z-10 pointer-events-none">
                {label}: {prefix}
                {val.toLocaleString()}
              </div>
              <div
                className="w-full rounded-t transition-all duration-500"
                style={{
                  height: `${pct}%`,
                  minHeight: val > 0 ? 4 : 0,
                  backgroundColor: color,
                  opacity: 0.85,
                }}
              />
            </div>
          )
        })}
      </div>
      {/* Visible X-Axis Date Range */}
      <div className="flex justify-between text-[10px] text-text-tertiary pt-1 border-t border-border-secondary">
        <span>{formatShortDay(data[0]?.day || "")}</span>
        {data.length > 2 && (
          <span>{formatShortDay(data[Math.floor(data.length / 2)]?.day || "")}</span>
        )}
        <span>{formatShortDay(data[data.length - 1]?.day || "")}</span>
      </div>
    </div>
  )
}

function HorizontalBar({
  label,
  value,
  max,
  color = "#009698",
}: {
  label: string
  value: number
  max: number
  color?: string
}) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-text-secondary font-medium truncate max-w-[70%]">{label}</span>
        <span className="text-text-tertiary font-semibold">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-bg-tertiary overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-3 w-32 bg-bg-tertiary rounded" />
      <div className="h-24 bg-bg-tertiary rounded" />
    </div>
  )
}

export default function AnalyticsPage() {
  const router = useRouter()

  const [data, setData] = useState<Analytics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    setError("")
    try {
      const res = await fetch("/api/admin/analytics", { cache: "no-store" })
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/admin")
          return
        }
        throw new Error("Failed to fetch analytics")
      }
      setData(await res.json())
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleExport = () => {
    if (!data) return
    const rows = [
      ["Date", "Total Attempts", "Confirmed Enrollments", "Revenue (KES)"],
      ...(data.byDay || []).map((d) => [
        new Date(d.day).toISOString().slice(0, 10),
        d.total,
        d.confirmed,
        d.revenue,
      ]),
    ]
    const csv = rows.map((r) => r.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `medassist-analytics-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const stats = data?.stats
  const byDay = data?.byDay || []
  const byCourse = data?.byCourse || []
  const byCounty = data?.byCounty || []
  const byReferral = data?.byReferral || []

  const conversionRate =
    stats && stats.total > 0 ? Math.round((stats.paid / stats.total) * 100) : 0

  const maxCourse = Math.max(...byCourse.map((d) => Number(d.total)), 1)
  const maxCounty = Math.max(...byCounty.map((d) => Number(d.total)), 1)
  const maxReferral = Math.max(...byReferral.map((d) => Number(d.total)), 1)

  return (
    <AdminShell
      title="Analytics & Reports"
      subtitle="Enrollment conversion, revenue trends, and regional reach — last 30 days"
      headerActions={
        <>
          <Button
            color="secondary"
            size="sm"
            iconLeading={RefreshCw01}
            disabled={isLoading}
            onClick={fetchData}
          >
            Refresh
          </Button>
          <Button
            color="primary"
            size="sm"
            iconLeading={Download01}
            disabled={isLoading || !data}
            onClick={handleExport}
          >
            Export CSV
          </Button>
        </>
      }
    >
      {error && (
        <div className="bg-bg-error-primary border border-utility-red-200 text-utility-red-700 px-4 py-3 rounded-lg text-sm font-medium">
          {error}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-bg-primary border border-border-secondary rounded-xl p-5 animate-pulse shadow-xs space-y-3"
            >
              <div className="h-2.5 w-24 bg-bg-tertiary rounded" />
              <div className="h-7 w-16 bg-bg-tertiary rounded" />
            </div>
          ))
        ) : (
          <>
            {[
              {
                label: "Confirmed Enrollments",
                value: stats?.paid ?? 0,
                sub: `${conversionRate}% conversion`,
                icon: TrendUp01,
                accent: false,
              },
              {
                label: "Confirmed Revenue",
                value: `KES ${(stats?.revenue ?? 0).toLocaleString()}`,
                sub: "Paid via Paystack",
                icon: Coins02,
                accent: true,
              },
              {
                label: "Checkout Attempts",
                value: stats?.total ?? 0,
                sub: `${stats?.failed ?? 0} failed/abandoned`,
                icon: Users01,
                accent: false,
              },
              {
                label: "Pending",
                value: stats?.pending ?? 0,
                sub: "Awaiting confirmation",
                icon: RefreshCw01,
                accent: false,
              },
            ].map(({ label, value, sub, icon: Icon, accent }) => (
              <div
                key={label}
                className="bg-bg-primary border border-border-secondary rounded-xl p-5 flex flex-col gap-2 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider">
                    {label}
                  </span>
                  <div className="size-8 rounded-lg bg-utility-brand-50 flex items-center justify-center shrink-0">
                    <Icon className="size-4 text-[#009698]" />
                  </div>
                </div>
                <span className={`text-2xl font-bold ${accent ? "text-[#009698]" : "text-text-primary"}`}>
                  {value}
                </span>
                <span className="text-[11px] text-text-tertiary">{sub}</span>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Enrollment Trend Chart */}
      <div className="bg-bg-primary border border-border-secondary rounded-xl p-5 shadow-xs">
        <h2 className="text-sm font-bold text-text-primary mb-1">Daily Confirmed Enrollments</h2>
        <p className="text-xs text-text-tertiary mb-3">Confirmed student signups over the past 30 days</p>
        {isLoading ? (
          <div className="h-36 bg-bg-tertiary rounded animate-pulse" />
        ) : byDay.length === 0 ? (
          <div className="h-36 flex items-center justify-center text-sm text-text-tertiary">
            No enrollment data in the last 30 days
          </div>
        ) : (
          <BarChart data={byDay} valueKey="confirmed" color="#009698" />
        )}
      </div>

      {/* Revenue Trend Chart */}
      <div className="bg-bg-primary border border-border-secondary rounded-xl p-5 shadow-xs">
        <h2 className="text-sm font-bold text-text-primary mb-1">Daily Confirmed Revenue</h2>
        <p className="text-xs text-text-tertiary mb-3">Confirmed tuition revenue (KES) over the past 30 days</p>
        {isLoading ? (
          <div className="h-36 bg-bg-tertiary rounded animate-pulse" />
        ) : byDay.length === 0 ? (
          <div className="h-36 flex items-center justify-center text-sm text-text-tertiary">
            No revenue data in the last 30 days
          </div>
        ) : (
          <BarChart data={byDay} valueKey="revenue" color="#0B213F" prefix="KES " />
        )}
      </div>

      {/* Bottom Breakdown Grid */}
      <div className="grid md:grid-cols-3 gap-5">
        <div className="bg-bg-primary border border-border-secondary rounded-xl p-5 shadow-xs">
          <h2 className="text-sm font-bold text-text-primary mb-1">By Programme</h2>
          <p className="text-xs text-text-tertiary mb-4">Attempts breakdown per programme</p>
          {isLoading ? (
            <SkeletonCard />
          ) : byCourse.length === 0 ? (
            <p className="text-xs text-text-tertiary">No data yet</p>
          ) : (
            <div className="space-y-3">
              {byCourse.map((d) => (
                <HorizontalBar key={d.course} label={d.course} value={Number(d.total)} max={maxCourse} />
              ))}
            </div>
          )}
        </div>

        <div className="bg-bg-primary border border-border-secondary rounded-xl p-5 shadow-xs">
          <h2 className="text-sm font-bold text-text-primary mb-1">Top Counties</h2>
          <p className="text-xs text-text-tertiary mb-4">Confirmed enrollments by county</p>
          {isLoading ? (
            <SkeletonCard />
          ) : byCounty.length === 0 ? (
            <p className="text-xs text-text-tertiary">No data yet</p>
          ) : (
            <div className="space-y-3">
              {byCounty.map((d) => (
                <HorizontalBar
                  key={d.county}
                  label={d.county}
                  value={Number(d.total)}
                  max={maxCounty}
                  color="#009698"
                />
              ))}
            </div>
          )}
        </div>

        <div className="bg-bg-primary border border-border-secondary rounded-xl p-5 shadow-xs">
          <h2 className="text-sm font-bold text-text-primary mb-1">Referral Sources</h2>
          <p className="text-xs text-text-tertiary mb-4">Where prospective students heard about us</p>
          {isLoading ? (
            <SkeletonCard />
          ) : byReferral.length === 0 ? (
            <p className="text-xs text-text-tertiary">No data yet</p>
          ) : (
            <div className="space-y-3">
              {byReferral.map((d) => (
                <HorizontalBar
                  key={d.referral}
                  label={d.referral}
                  value={Number(d.total)}
                  max={maxReferral}
                  color="#0B213F"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  )
}
