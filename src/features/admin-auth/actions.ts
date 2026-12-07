'use server';

import { createHash, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSession, deleteSession } from '@/shared/auth/session';
import { toLocale } from '@/shared/i18n/locales';
import { logValidationIssues } from '@/shared/validation/logValidationIssues';
import { getClientIp } from '@/features/admin-auth/clientIp';
import {
  DUMMY_PASSWORD_HASH,
  type LoginErrorCode,
} from '@/features/admin-auth/constants';
import {
  clearFailures,
  isBlocked,
  registerFailure,
} from '@/features/admin-auth/rateLimit';
import { loginSchema } from '@/features/admin-auth/schemas';

type LoginResult = { error: LoginErrorCode };

function isSameUsername(input: string, expected: string): boolean {
  // hashing first gives both buffers the same length, as timingSafeEqual requires
  const inputDigest = createHash('sha256').update(input).digest();
  const expectedDigest = createHash('sha256').update(expected).digest();
  return timingSafeEqual(inputDigest, expectedDigest);
}

async function checkCredentials(
  username: string,
  password: string
): Promise<LoginErrorCode | null> {
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!adminUsername || !adminPasswordHash) {
    console.error('ADMIN_USERNAME or ADMIN_PASSWORD_HASH is not set');
    return 'server_misconfigured';
  }

  const isUsernameValid = isSameUsername(username, adminUsername);
  const isPasswordValid = await bcrypt.compare(
    password,
    isUsernameValid ? adminPasswordHash : DUMMY_PASSWORD_HASH
  );

  return isUsernameValid && isPasswordValid ? null : 'invalid_credentials';
}

export async function loginAction(
  locale: string,
  formData: FormData
): Promise<LoginResult> {
  const ip = getClientIp(await headers());
  if (isBlocked(ip)) return { error: 'too_many_attempts' };

  const parsed = loginSchema.safeParse(
    formData instanceof FormData ? Object.fromEntries(formData) : null
  );
  if (!parsed.success) {
    registerFailure(ip);
    logValidationIssues('loginAction', parsed.error);
    return { error: 'validation_failed' };
  }

  try {
    const { username, password } = parsed.data;
    const errorCode = await checkCredentials(username, password);
    if (errorCode === 'invalid_credentials') registerFailure(ip);
    if (errorCode) return { error: errorCode };

    clearFailures(ip);
    await createSession();
  } catch (error) {
    console.error('Login failed:', error);
    return { error: 'unexpected' };
  }

  // outside the try: redirect() throws NEXT_REDIRECT, which the catch would swallow
  redirect(`/${toLocale(locale)}/admin/puppys`);
}

export async function logoutAction(locale: string): Promise<void> {
  await deleteSession();
  redirect(`/${toLocale(locale)}`);
}
