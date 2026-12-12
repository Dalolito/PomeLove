import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import bcrypt from 'bcryptjs';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSession } from '@/shared/auth/session';
import { getAdminCredentials } from '@/shared/config/env';
import { loginAction } from '@/features/admin-auth/actions';
import { MAX_FAILED_ATTEMPTS } from '@/features/admin-auth/rate-limit';

vi.mock('next/headers', () => ({ headers: vi.fn() }));

vi.mock('next/navigation', () => ({
  redirect: vi.fn(() => {
    throw new Error('NEXT_REDIRECT');
  }),
}));

vi.mock('@/shared/auth/session', () => ({ createSession: vi.fn() }));

vi.mock('@/shared/config/env', () => ({ getAdminCredentials: vi.fn() }));

const headersMock = vi.mocked(headers);
const redirectMock = vi.mocked(redirect);
const createSessionMock = vi.mocked(createSession);
const getAdminCredentialsMock = vi.mocked(getAdminCredentials);

const USERNAME = 'admin';
const PASSWORD = 'correct-password';
// a low cost keeps the test fast; the action only calls bcrypt.compare
const PASSWORD_HASH = bcrypt.hashSync(PASSWORD, 4);

// the rate limit is in memory, so every test logs in from its own ip
let ipCounter = 0;

function useNewClientIp(): void {
  ipCounter += 1;
  headersMock.mockResolvedValue(
    new Headers({ 'x-forwarded-for': `203.0.113.${ipCounter}` }) as Awaited<
      ReturnType<typeof headers>
    >
  );
}

function buildLoginForm(username: string, password: string): FormData {
  const formData = new FormData();
  formData.append('username', username);
  formData.append('password', password);
  return formData;
}

beforeEach(() => {
  vi.clearAllMocks();
  // clearAllMocks keeps a rejected implementation set by an earlier test
  createSessionMock.mockReset();
  useNewClientIp();
  getAdminCredentialsMock.mockReturnValue({
    username: USERNAME,
    passwordHash: PASSWORD_HASH,
  });
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('loginAction', () => {
  it('returns invalid_credentials for a wrong password', async () => {
    const result = await loginAction('es', buildLoginForm(USERNAME, 'wrong'));

    expect(result).toEqual({ ok: false, code: 'invalid_credentials' });
    expect(createSessionMock).not.toHaveBeenCalled();
  });

  it('returns too_many_attempts after the allowed failures', async () => {
    for (let attempt = 0; attempt < MAX_FAILED_ATTEMPTS; attempt += 1) {
      await loginAction('es', buildLoginForm(USERNAME, 'wrong'));
    }

    const result = await loginAction('es', buildLoginForm(USERNAME, PASSWORD));

    expect(result).toEqual({ ok: false, code: 'too_many_attempts' });
    expect(createSessionMock).not.toHaveBeenCalled();
  });

  it('returns validation_failed for an empty form', async () => {
    const result = await loginAction('es', new FormData());

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
  });

  it('returns server_misconfigured without admin credentials', async () => {
    getAdminCredentialsMock.mockReturnValue(null);

    const result = await loginAction('es', buildLoginForm(USERNAME, PASSWORD));

    expect(result).toEqual({ ok: false, code: 'server_misconfigured' });
  });

  it('returns unexpected when the session cannot be created', async () => {
    createSessionMock.mockRejectedValue(new Error('cookies unavailable'));

    const result = await loginAction('es', buildLoginForm(USERNAME, PASSWORD));

    expect(result).toEqual({ ok: false, code: 'unexpected' });
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it('creates the session and redirects to the admin', async () => {
    await expect(
      loginAction('en', buildLoginForm(USERNAME, PASSWORD))
    ).rejects.toThrow('NEXT_REDIRECT');

    expect(createSessionMock).toHaveBeenCalledOnce();
    expect(redirectMock).toHaveBeenCalledWith('/en/admin/puppys');
  });
});
