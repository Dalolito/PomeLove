import 'server-only';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { buildAdminLoginPath } from '@/shared/auth/constants';
import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
  signSessionToken,
  verifySession,
} from '@/shared/auth/session-token';
import { isProduction } from '@/shared/config/env';

export class UnauthorizedError extends Error {
  constructor() {
    super('unauthorized');
    this.name = 'UnauthorizedError';
  }
}

export async function createSession(): Promise<void> {
  const token = await signSessionToken();
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function hasValidSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = await verifySession(
    cookieStore.get(SESSION_COOKIE_NAME)?.value
  );
  return session !== null;
}

export async function requireAdmin(): Promise<void> {
  if (!(await hasValidSession())) {
    throw new UnauthorizedError();
  }
}

// admin pages call it when a read fails; any other error is theirs to handle
export function redirectIfUnauthorized(error: unknown, locale: string): void {
  if (error instanceof UnauthorizedError) {
    redirect(buildAdminLoginPath(locale));
  }
}
