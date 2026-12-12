'use server';

import { createHash, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSession, deleteSession } from '@/shared/auth/session';
import { getAdminCredentials } from '@/shared/config/env';
import { toLocale } from '@/shared/i18n/locales';
import type { ActionFailure } from '@/shared/utils/action-result';
import { logValidationIssues } from '@/shared/validation/log-validation-issues';
import { getClientIp } from '@/features/admin-auth/client-ip';
import {
  DUMMY_PASSWORD_HASH,
  type LoginErrorCode,
} from '@/features/admin-auth/constants';
import {
  clearFailures,
  isBlocked,
  registerFailure,
} from '@/features/admin-auth/rate-limit';
import { loginSchema } from '@/features/admin-auth/schemas';

// on success the action redirects, so it only returns a failure
type LoginResult = ActionFailure<LoginErrorCode>;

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
  const credentials = getAdminCredentials();

  if (!credentials) {
    console.error('ADMIN_USERNAME or ADMIN_PASSWORD_HASH is not set');
    return 'server_misconfigured';
  }

  const isUsernameValid = isSameUsername(username, credentials.username);
  const isPasswordValid = await bcrypt.compare(
    password,
    isUsernameValid ? credentials.passwordHash : DUMMY_PASSWORD_HASH
  );

  return isUsernameValid && isPasswordValid ? null : 'invalid_credentials';
}

export async function loginAction(
  locale: string,
  formData: FormData
): Promise<LoginResult> {
  const ip = getClientIp(await headers());
  if (isBlocked(ip)) return { ok: false, code: 'too_many_attempts' };

  const parsed = loginSchema.safeParse(
    formData instanceof FormData ? Object.fromEntries(formData) : null
  );
  if (!parsed.success) {
    registerFailure(ip);
    logValidationIssues('loginAction', parsed.error);
    return { ok: false, code: 'validation_failed' };
  }

  try {
    const { username, password } = parsed.data;
    const errorCode = await checkCredentials(username, password);
    if (errorCode === 'invalid_credentials') registerFailure(ip);
    if (errorCode) return { ok: false, code: errorCode };

    clearFailures(ip);
    await createSession();
  } catch (error) {
    console.error('Login failed:', error);
    return { ok: false, code: 'unexpected' };
  }

  // outside the try: redirect() throws NEXT_REDIRECT, which the catch would swallow
  redirect(`/${toLocale(locale)}/admin/puppys`);
}

export async function logoutAction(locale: string): Promise<void> {
  await deleteSession();
  redirect(`/${toLocale(locale)}`);
}
