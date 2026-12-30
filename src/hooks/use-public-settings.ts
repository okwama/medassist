"use client"

import { useEffect, useState } from "react"

export interface PublicCourseSettings {
  cohortName: string
  courseName: string
  coursePrice: number
  courseStartDate: string
  courseDuration: string
  whatsappGroupLink: string
  heroImageUrl: string
  lightweightMode: boolean
}

export const DEFAULT_HERO_IMAGE = "/hero-graduate.jpg"

export const DEFAULT_PUBLIC_SETTINGS: PublicCourseSettings = {
  cohortName: "Cohort 2",
  courseName: "Medical Virtual Assistant Programme",
  coursePrice: 8000,
  courseStartDate: "April 2027",
  courseDuration: "6 Weeks · Sat & Sun",
  whatsappGroupLink: "",
  heroImageUrl: "",
  lightweightMode: false,
}

let cachedSettings: PublicCourseSettings | null = null
let inflightPromise: Promise<PublicCourseSettings> | null = null

export function invalidatePublicSettingsCache() {
  cachedSettings = null
  inflightPromise = null
}

async function fetchPublicSettings(): Promise<PublicCourseSettings> {
  if (cachedSettings) return cachedSettings
  if (inflightPromise) return inflightPromise

  inflightPromise = fetch("/api/public/settings", { cache: "no-store" })
    .then(async (res) => {
      if (!res.ok) return DEFAULT_PUBLIC_SETTINGS
      const data = await res.json()
      const next: PublicCourseSettings = {
        cohortName: data.cohortName || DEFAULT_PUBLIC_SETTINGS.cohortName,
        courseName: data.courseName || DEFAULT_PUBLIC_SETTINGS.courseName,
        coursePrice: Number(data.coursePrice || DEFAULT_PUBLIC_SETTINGS.coursePrice),
        courseStartDate: data.courseStartDate || DEFAULT_PUBLIC_SETTINGS.courseStartDate,
        courseDuration: data.courseDuration || DEFAULT_PUBLIC_SETTINGS.courseDuration,
        whatsappGroupLink: data.whatsappGroupLink ?? DEFAULT_PUBLIC_SETTINGS.whatsappGroupLink,
        heroImageUrl: data.heroImageUrl ?? "",
        lightweightMode: Boolean(data.lightweightMode),
      }
      cachedSettings = next
      return next
    })
    .catch(() => DEFAULT_PUBLIC_SETTINGS)
    .finally(() => {
      inflightPromise = null
    })

  return inflightPromise
}

export function usePublicSettings(
  initialOverrides?: Partial<PublicCourseSettings>
): PublicCourseSettings {
  const [settings, setSettings] = useState<PublicCourseSettings>(() => ({
    ...DEFAULT_PUBLIC_SETTINGS,
    ...(cachedSettings ?? {}),
    ...(initialOverrides ?? {}),
  }))

  useEffect(() => {
    let active = true
    fetchPublicSettings().then((next) => {
      if (active) setSettings(next)
    })
    return () => {
      active = false
    }
  }, [])

  return settings
}
