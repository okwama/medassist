import { NextRequest, NextResponse } from 'next/server'
import { getAllTestimonials, updateTestimonialApproval, deleteTestimonial } from '@/lib/db'

export async function GET() {
  try {
    const list = await getAllTestimonials()
    return NextResponse.json({ success: true, testimonials: list })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, is_approved } = await req.json()
    if (!id || typeof is_approved !== 'boolean') {
      return NextResponse.json({ error: 'Valid id and is_approved boolean are required' }, { status: 400 })
    }

    await updateTestimonialApproval(Number(id), is_approved)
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
    return NextResponse.json({ success: true, message: `Testimonial ${id} deleted` })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
