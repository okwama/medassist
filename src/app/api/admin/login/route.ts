import { NextRequest, NextResponse } from 'next/server'
import { SignJWT } from 'jose'
import { timingSafeEqual } from 'crypto'

function safeStringCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) {
    timingSafeEqual(bufA, bufA)
    return false
  }
  return timingSafeEqual(bufA, bufB)
}

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json()

    const expectedUsername = process.env.ADMIN_USERNAME || 'admin'
    const expectedPassword = process.env.ADMIN_PASSWORD || 'changeme123'
    const jwtSecret = process.env.ADMIN_JWT_SECRET

    if (!jwtSecret) {
      console.error('[SECURITY CRITICAL] ADMIN_JWT_SECRET is missing')
      return NextResponse.json({ error: 'Server authentication misconfigured' }, { status: 500 })
    }

    const isValidUser = safeStringCompare(String(username || ''), expectedUsername)
    const isValidPass = safeStringCompare(String(password || ''), expectedPassword)

    if (!isValidUser || !isValidPass) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    const secret = new TextEncoder().encode(jwtSecret)
    const token = await new SignJWT({ username })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('8h')
      .sign(secret)

    const res = NextResponse.json({ success: true })
    res.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 8, // 8 hours
      path: '/'
    })

    return res

  } catch (err: any) {
    console.error('[admin login error]:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
