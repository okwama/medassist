import { NextRequest, NextResponse } from 'next/server'
import { insertTestimonial, getApprovedTestimonials } from '@/lib/db'

// GET /api/feedback: Returns all approved testimonials for public display
export async function GET() {
  try {
    const testimonials = await getApprovedTestimonials()
    return NextResponse.json({ success: true, testimonials })
  } catch (err: any) {
    console.error('[get feedback error]:', err)
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

// POST /api/feedback: Students submit reviews & feedback
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const name = String(body?.name || '').trim()
    const cohort = String(body?.cohort || 'Cohort 1').trim()
    const role = String(body?.role || 'Medical VA Graduate').trim()
    const rating = Math.min(5, Math.max(1, Number(body?.rating) || 5))
    const review = String(body?.review || '').trim()
    const avatar_url = body?.avatar_url ? String(body.avatar_url).trim() : undefined

    if (!name || !review) {
      return NextResponse.json({ error: 'Name and testimonial review are required.' }, { status: 400 })
    }

    if (review.length < 20) {
      return NextResponse.json({ error: 'Please provide a review of at least 20 characters.' }, { status: 400 })
    }

    const newTestimonial = await insertTestimonial({
      name,
      cohort,
      role,
      rating,
      review,
      avatar_url,
      is_approved: false, // Requires instructor moderation before publishing
    })

    return NextResponse.json({
      success: true,
      message: 'Thank you for your feedback! Your review has been submitted for approval.',
      testimonial: newTestimonial,
    })
  } catch (err: any) {
    console.error('[submit feedback error]:', err)
    return NextResponse.json({ error: 'Unable to submit review at this time.' }, { status: 500 })
  }
}
