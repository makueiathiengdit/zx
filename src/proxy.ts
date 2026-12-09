import { NextResponse, type NextRequest } from 'next/server'

import { defaultLocale, isLocale } from './i18n/config'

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

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const first = pathname.split('/')[1]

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
  // Skip the CMS, API, Next.js internals and static files.
  matcher: ['/((?!admin|api|uploads|_next|next|favicon|og-default|robots.txt|sitemap.xml|.*\\.[\\w]+$).*)'],
}

