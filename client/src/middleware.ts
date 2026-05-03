import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { ADMIN_GATE_COOKIE } from '@/lib/adminGate'

function isAdminLoginPath(pathname: string) {
  return (
    pathname === '/dashboard/login' ||
    pathname.startsWith('/dashboard/login/') ||
    pathname === '/Admin/login' ||
    pathname.startsWith('/Admin/login/')
  )
}

/** Paths that require admin gate cookie (set only after successful admin login). */
function requiresAdminGate(pathname: string): boolean {
  if (isAdminLoginPath(pathname)) return false
  if (pathname === '/dashboard' || pathname === '/dashboard/') return true
  if (pathname.startsWith('/dashboard/')) return true
  if (pathname === '/Admin' || pathname === '/Admin/') return true
  if (pathname.startsWith('/Admin/')) return true
  return false
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (!requiresAdminGate(pathname)) {
    return NextResponse.next()
  }

  const gate = request.cookies.get(ADMIN_GATE_COOKIE)?.value
  if (gate !== '1') {
    const login = new URL('/dashboard/login', request.url)
    return NextResponse.redirect(login)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard', '/dashboard/:path*', '/Admin', '/Admin/:path*'],
}
