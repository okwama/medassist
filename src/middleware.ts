import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  const isPageRequest = pathname.startsWith('/admin') && pathname !== '/admin'
  const isApiRequest = pathname.startsWith('/api/admin') && pathname !== '/api/admin/login'

  if (isPageRequest || isApiRequest) {
    const token = req.cookies.get('admin_token')?.value

    if (!token) {
      if (isApiRequest) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      return NextResponse.redirect(new URL('/admin', req.url))
    }

    try {
      const secretKey = process.env.ADMIN_JWT_SECRET
      if (!secretKey) {
        console.error('[SECURITY CRITICAL] ADMIN_JWT_SECRET is missing')
        if (isApiRequest) {
          return NextResponse.json({ error: 'Server authentication misconfigured' }, { status: 500 })
        }
        return NextResponse.redirect(new URL('/admin', req.url))
      }

      const secret = new TextEncoder().encode(secretKey)
      const { payload } = await jwtVerify(token, secret)

      // Enforce read-only viewer role on mutating admin API requests (allow logout)
      const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)
      if (
        isApiRequest &&
        isMutating &&
        pathname !== '/api/admin/logout' &&
        payload.role === 'viewer'
      ) {
        return NextResponse.json(
          { error: 'Read-only Viewer accounts cannot modify data.' },
          { status: 403 }
        )
      }
    } catch {
      if (isApiRequest) {
        return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 })
      }
      return NextResponse.redirect(new URL('/admin', req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
