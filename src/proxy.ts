import { NextResponse, type NextRequest } from 'next/server'

import { defaultLocale, isLocale } from './i18n/config'
import { adminHost, siteUrl } from './lib/utils'

/** Pick the visitor's preferred language from the browser, falling back to English. */
function preferredLocale(req: NextRequest) {
  const cookie = req.cookies.get('NEXT_LOCALE')?.value
  if (isLocale(cookie)) return cookie
  const header = req.headers.get('accept-language') || ''
  for (const part of header.split(',')) {
    const code = part.split(';')[0].trim().toLowerCase().split('-')[0]
    if (isLocale(code)) return code
  }
  return defaultLocale
}

/** The host the visitor asked for (nginx passes it through), without the port. */
function requestHost(req: NextRequest) {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || ''
  return host.split(',')[0].trim().toLowerCase().replace(/:\d+$/, '')
}

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl
  const first = pathname.split('/')[1]
  const isAdminPath = first === 'admin'

  // With ADMIN_HOST set, the admin lives only on that subdomain and the public site only on the main domain.
  if (adminHost) {
    const onAdminHost = requestHost(req) === adminHost
    if (onAdminHost && !isAdminPath) {
      if (pathname === '/') return NextResponse.redirect(new URL(`https://${adminHost}/admin`))
      return NextResponse.redirect(new URL(`${siteUrl}${pathname}${search}`))
    }
    if (!onAdminHost && isAdminPath) {
      return NextResponse.redirect(new URL(`https://${adminHost}${pathname}${search}`))
    }
  }
  if (isAdminPath) return NextResponse.next()

  if (isLocale(first)) {
    const res = NextResponse.next()
    res.cookies.set('NEXT_LOCALE', first, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
    return res
  }

  const url = req.nextUrl.clone()
  url.pathname = `/${preferredLocale(req)}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  // The admin (only to move it between hosts), and the site pages. Skip the API, Next.js internals and static files.
  matcher: [
    '/admin/:path*',
    '/((?!admin|api|uploads|_next|next|favicon|og-default|robots.txt|sitemap.xml|.*\\.[\\w]+$).*)',
  ],
}
