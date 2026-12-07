import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySession } from '@/shared/auth/sessionToken';
import { DEFAULT_LOCALE, toLocale } from '@/shared/i18n/locales';

// any first segment, so unknown locales (/fr/admin) are protected too
const ADMIN_PATH = /^\/[^/]+\/admin(\/|$)/;
const LOGIN_PATH = /^\/[^/]+\/admin-login\/?$/;
const LEGACY_ADMIN_PATH = /^\/admin(-login)?(\/|$)/;

function redirectTo(path: string, request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL(path, request.url));
}

function isServerActionRequest(request: NextRequest): boolean {
  return request.method === 'POST' && request.headers.has('next-action');
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/') {
    return redirectTo(`/${DEFAULT_LOCALE}`, request);
  }

  if (LEGACY_ADMIN_PATH.test(pathname)) {
    return redirectTo(`/${DEFAULT_LOCALE}${pathname}`, request);
  }

  const isAdminPath = ADMIN_PATH.test(pathname);
  const isLoginPath = LOGIN_PATH.test(pathname);
  if (!isAdminPath && !isLoginPath) {
    return NextResponse.next();
  }

  const session = await verifySession(
    request.cookies.get(SESSION_COOKIE_NAME)?.value
  );
  const locale = toLocale(pathname.split('/')[1]);

  // actions run requireAdmin() and answer 'unauthorized'; a redirect breaks the client
  if (isAdminPath && !session && !isServerActionRequest(request)) {
    return redirectTo(`/${locale}/admin-login`, request);
  }

  if (isLoginPath && session) {
    return redirectTo(`/${locale}/admin/puppys`, request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|api|favicon.ico|uploads).*)'],
};
