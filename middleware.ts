import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 1. Diagnostics route protection in production
  if (process.env.NODE_ENV === 'production' && pathname.startsWith('/diagnostics')) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Legacy Android promo links now resolve to the single common showcase.
  if (pathname === '/android') {
    return NextResponse.redirect(new URL('/showcase#android-download', request.url));
  }

  // 2. Root path (/) intelligent OS routing
  if (pathname === '/') {
    const hasQueryBypass = searchParams.get('bypass') === '1' || searchParams.get('app') === '1';

    // The explicit URL is the one-time web-app escape hatch on non-iOS systems.
    if (hasQueryBypass) {
      return NextResponse.next();
    }

    // Inspect User-Agent header for initial device routing
    const ua = request.headers.get('user-agent') || '';

    // iOS (iPhone, iPad, iPod UA) -> Direct Web App access
    if (/iPad|iPhone|iPod/i.test(ua)) {
      return NextResponse.next();
    }

    // Android, desktop, and every other OS share one common showcase page.
    const response = NextResponse.redirect(new URL('/showcase', request.url));
    response.cookies.set('tg_bypass_promo', '', { path: '/', maxAge: 0, sameSite: 'lax' });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/android', '/diagnostics/:path*'],
};

