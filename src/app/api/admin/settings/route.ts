import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getAllSiteSettings, initDb, setSiteSetting } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await initDb()

    const settings = await getAllSiteSettings()

    return NextResponse.json(
      {
        settings: {
          cohort_name: settings.cohort_name || process.env.COHORT_NAME || 'Cohort 2',
          course_price: settings.course_price || process.env.COURSE_PRICE || '8000',
          course_name:
            settings.course_name ||
            process.env.COURSE_NAME ||
            'Medical Virtual Assistant Programme',
          course_start_date: settings.course_start_date || 'April 2027',
          course_duration:
            settings.course_duration || process.env.COURSE_DURATION || '6 Weeks · Sat & Sun',
          whatsapp_group_link:
            settings.whatsapp_group_link ?? process.env.WHATSAPP_GROUP_LINK ?? '',
          hero_image_url: settings.hero_image_url ?? '',
          lightweight_mode: settings.lightweight_mode ?? 'false',
        },
      },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err: any) {
    console.error('[admin settings GET error]:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    await initDb()

    // Allow standalone hero image update/reset without requiring all course fields
    if (body.onlyHeroImage === true) {
      const nextHeroUrl = String(body.heroImageUrl ?? '').trim()
      await setSiteSetting('hero_image_url', nextHeroUrl)
      revalidatePath('/')
      return NextResponse.json({ success: true, heroImageUrl: nextHeroUrl })
    }

    const parsedPrice = Number(body.coursePrice)
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json(
        { error: 'Course price must be a valid amount greater than 0.' },
        { status: 400 }
      )
    }

    const updates = [
      ['cohort_name', String(body.cohortName ?? 'Cohort 2').trim() || 'Cohort 2'],
      ['course_price', String(Math.round(parsedPrice))],
      [
        'course_name',
        String(body.courseName ?? '').trim() || 'Medical Virtual Assistant Programme',
      ],
      ['course_start_date', String(body.courseStartDate ?? '').trim() || 'April 2027'],
      ['course_duration', String(body.courseDuration ?? '').trim() || '6 Weeks · Sat & Sun'],
      ['whatsapp_group_link', String(body.whatsappGroupLink ?? '').trim()],
      ['lightweight_mode', body.lightweightMode ? 'true' : 'false'],
    ] as Array<[string, string]>

    if (typeof body.heroImageUrl === 'string') {
      updates.push(['hero_image_url', body.heroImageUrl.trim()])
    }

    for (const [key, value] of updates) {
      await setSiteSetting(key, value)
    }

    revalidatePath('/')
    revalidatePath('/programs')

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('[admin settings POST error]:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
