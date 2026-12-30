import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import {
  getAllTestimonials,
  insertTestimonial,
  updateTestimonial,
  updateTestimonialApproval,
  deleteTestimonial,
} from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const list = await getAllTestimonials()
    return NextResponse.json(
      { success: true, testimonials: list },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const name = String(body?.name || '').trim()
    const cohort = String(body?.cohort || 'Cohort 1').trim()
    const role = String(body?.role || 'Certified Medical Virtual Assistant').trim()
    const rating = Math.min(5, Math.max(1, Number(body?.rating) || 5))
    const review = String(body?.review || '').trim()
    const avatar_url = body?.avatar_url ? String(body.avatar_url).trim() : undefined
    const is_approved = typeof body?.is_approved === 'boolean' ? body.is_approved : true

    if (!name || !review) {
      return NextResponse.json({ error: 'Student name and review text are required.' }, { status: 400 })
    }

    const created = await insertTestimonial({
      name,
      cohort,
      role,
      rating,
      review,
      avatar_url,
      is_approved,
    })

    revalidatePath('/')
    return NextResponse.json({ success: true, testimonial: created })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create testimonial.' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const id = Number(body?.id)
    const name = String(body?.name || '').trim()
    const cohort = String(body?.cohort || 'Cohort 1').trim()
    const role = String(body?.role || 'Certified Medical Virtual Assistant').trim()
    const rating = Math.min(5, Math.max(1, Number(body?.rating) || 5))
    const review = String(body?.review || '').trim()
    const avatar_url = body?.avatar_url ? String(body.avatar_url).trim() : null
    const is_approved = typeof body?.is_approved === 'boolean' ? body.is_approved : undefined

    if (!id || !name || !review) {
      return NextResponse.json({ error: 'Valid id, name, and review are required.' }, { status: 400 })
    }

    const updated = await updateTestimonial(id, {
      name,
      cohort,
      role,
      rating,
      review,
      avatar_url,
      is_approved,
    })

    revalidatePath('/')
    return NextResponse.json({ success: true, testimonial: updated })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update testimonial.' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, is_approved } = await req.json()
    if (!id || typeof is_approved !== 'boolean') {
      return NextResponse.json({ error: 'Valid id and is_approved boolean are required' }, { status: 400 })
    }

    await updateTestimonialApproval(Number(id), is_approved)
    revalidatePath('/')
    return NextResponse.json({ success: true, message: `Testimonial ${id} updated` })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = Number(searchParams.get('id'))
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    await deleteTestimonial(id)
    revalidatePath('/')
    return NextResponse.json({ success: true, message: `Testimonial ${id} deleted` })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
