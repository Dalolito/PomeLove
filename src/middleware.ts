import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  verifySession,
} from '@/shared/auth/session-token';
import { DEFAULT_LOCALE, toLocale } from '@/shared/i18n/locales';
import { isCanonicalRedirectDisabled, isProduction } from '@/shared/config/env';
import { CANONICAL_HOST, SITE_URL } from '@/shared/config/site';

// any first segment, so unknown locales (/fr/admin) are protected too
const ADMIN_PATH = /^\/[^/]+\/admin(\/|$)/;
const LOGIN_PATH = /^\/[^/]+\/admin-login\/?$/;
const LEGACY_ADMIN_PATH = /^\/admin(-login)?(\/|$)/;

// local runs and Railway healthchecks must not be sent to the public domain
const HOSTS_SERVED_AS_IS = [
  CANONICAL_HOST,
  'localhost',
  '127.0.0.1',
  'healthcheck.railway.app',
];

function redirectTo(path: string, request: NextRequest): NextResponse {
  return NextResponse.redirect(new URL(path, request.url));
}

// behind Railway's proxy the public host arrives in x-forwarded-host; host may be internal
function getRequestHost(request: NextRequest): string {
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0];
  const host = forwardedHost?.trim() || request.headers.get('host') || '';
  return host.split(':')[0];
}

function getCanonicalRedirect(request: NextRequest): NextResponse | null {
  if (!isProduction()) return null;
  if (isCanonicalRedirectDisabled()) return null;

  if (HOSTS_SERVED_AS_IS.includes(getRequestHost(request))) return null;

  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(`${SITE_URL}${pathname}${search}`, 301);
}

function isServerActionRequest(request: NextRequest): boolean {
  return request.method === 'POST' && request.headers.has('next-action');
}

export async function middleware(request: NextRequest) {
  const canonicalRedirect = getCanonicalRedirect(request);
  if (canonicalRedirect) return canonicalRedirect;

  const { pathname } = request.nextUrl;

  if (pathname === '/') {
    return NextResponse.redirect(
      new URL(`/${DEFAULT_LOCALE}`, request.url),
      308
    );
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
