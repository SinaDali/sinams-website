import { NextResponse, type NextRequest } from 'next/server'
import { DEFAULT_LOCALE, isLocale } from './lib/i18n'

// Every page lives under /en, /fa, /tr or /ar. English is the default;
// a visitor's own choice is remembered in a cookie.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const first = pathname.split('/')[1] ?? ''
  if (isLocale(first)) return NextResponse.next()

  const saved = request.cookies.get('locale')?.value ?? ''
  const locale = isLocale(saved) ? saved : DEFAULT_LOCALE
  const url = request.nextUrl.clone()
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/((?!_next|api|favicon|icon|.*\\..*).*)'],
}
