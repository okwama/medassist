import { NextResponse } from 'next/server'
import { getSiteSetting, getSiteSettingBoolean, getSiteSettingNumber, initDb } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await initDb()

    const settings = {
      cohortName: await getSiteSetting('cohort_name', process.env.COHORT_NAME || 'Cohort 2'),
      coursePrice: await getSiteSettingNumber('course_price', Number(process.env.COURSE_PRICE || 8000)),
      courseName: await getSiteSetting(
        'course_name',
        process.env.COURSE_NAME || 'Medical Virtual Assistant Programme'
      ),
      courseStartDate: await getSiteSetting('course_start_date', 'April 2027'),
      courseDuration: await getSiteSetting(
        'course_duration',
        process.env.COURSE_DURATION || '6 Weeks · Sat & Sun'
      ),
      whatsappGroupLink: await getSiteSetting(
        'whatsapp_group_link',
        process.env.WHATSAPP_GROUP_LINK || ''
      ),
      heroImageUrl: await getSiteSetting('hero_image_url', ''),
      lightweightMode: await getSiteSettingBoolean('lightweight_mode', false),
    }

    return NextResponse.json(settings, {
      headers: { 'Cache-Control': 'no-store' },
    })
  } catch (err: any) {
    console.error('[public settings error]:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
