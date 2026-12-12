import { SignJWT } from 'jose';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SESSION_DURATION_SECONDS,
  signSessionToken,
  verifySession,
} from '@/shared/auth/session-token';

const TEST_SECRET = 'test-secret-with-at-least-32-characters!';

describe('session token', () => {
  beforeEach(() => {
    vi.stubEnv('SESSION_SECRET', TEST_SECRET);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('verifies a token it signed', async () => {
    const token = await signSessionToken();

    const payload = await verifySession(token);

    expect(payload?.sub).toBe('admin');
    expect(payload!.exp! - payload!.iat!).toBe(SESSION_DURATION_SECONDS);
  });

  it('rejects a tampered token', async () => {
    const token = await signSessionToken();
    const [header, payload, signature] = token.split('.');
    const tamperedPayload = Buffer.from(
      JSON.stringify({ sub: 'admin', exp: 9999999999 })
    ).toString('base64url');

    expect(
      await verifySession(`${header}.${tamperedPayload}.${signature}`)
    ).toBeNull();
    expect(
      await verifySession(`${header}.${payload}.x${signature}`)
    ).toBeNull();
  });

  it('rejects an expired token', async () => {
    vi.useFakeTimers();
    const token = await signSessionToken();

    vi.advanceTimersByTime((SESSION_DURATION_SECONDS + 1) * 1000);

    expect(await verifySession(token)).toBeNull();
  });

  it('rejects a token signed with another key', async () => {
    const token = await new SignJWT()
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject('admin')
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(new TextEncoder().encode('another-secret-with-32-characters-ok'));

    expect(await verifySession(token)).toBeNull();
  });

  it('rejects garbage and missing tokens', async () => {
    expect(await verifySession('anything')).toBeNull();
    expect(await verifySession(undefined)).toBeNull();
  });

  it('returns null instead of throwing when the secret is too short', async () => {
    const token = await signSessionToken();
    vi.stubEnv('SESSION_SECRET', 'short');

    expect(await verifySession(token)).toBeNull();
    await expect(signSessionToken()).rejects.toThrow(/SESSION_SECRET/);
  });
});
