import {
  getApprovedTestimonials,
  getSiteSetting,
  getSiteSettingBoolean,
  getSiteSettingNumber,
  initDb,
} from "@/lib/db"
import { HomeLandingClient, HomeTestimonial } from "@/components/marketing/home-landing-client"

export const dynamic = "force-dynamic"

export default async function LandingPage() {
  await initDb()

  const initialSettings = {
    cohortName: await getSiteSetting("cohort_name", process.env.COHORT_NAME || "Cohort 2"),
    coursePrice: await getSiteSettingNumber("course_price", Number(process.env.COURSE_PRICE || 8000)),
    courseName: await getSiteSetting(
      "course_name",
      process.env.COURSE_NAME || "Medical Virtual Assistant Programme"
    ),
    courseStartDate: await getSiteSetting("course_start_date", "April 2027"),
    courseDuration: await getSiteSetting(
      "course_duration",
      process.env.COURSE_DURATION || "6 Weeks · Sat & Sun"
    ),
    whatsappGroupLink: await getSiteSetting(
      "whatsapp_group_link",
      process.env.WHATSAPP_GROUP_LINK || ""
    ),
    heroImageUrl: await getSiteSetting("hero_image_url", ""),
    lightweightMode: await getSiteSettingBoolean("lightweight_mode", false),
  }

  let approvedTestimonials: HomeTestimonial[] = []
  try {
    const rows = await getApprovedTestimonials()
    approvedTestimonials = rows.map((t) => ({
      quote: t.review,
      name: t.name,
      role: [t.role, t.cohort].filter(Boolean).join(" · "),
      image: t.avatar_url || "",
    }))
  } catch (err) {
    console.warn("[home] failed to load approved testimonials", err)
  }

  return (
    <HomeLandingClient
      initialSettings={initialSettings}
      approvedTestimonials={approvedTestimonials}
    />
  )
}
