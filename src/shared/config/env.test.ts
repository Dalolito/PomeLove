import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  getAdminCredentials,
  getCloudinaryCloudName,
  getCloudinaryCredentials,
  getGoogleVerificationCode,
  getSessionSecret,
  isCanonicalRedirectDisabled,
  isProduction,
} from '@/shared/config/env';

const VALID_SECRET = 'x'.repeat(32);

describe('env', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('reads NODE_ENV on every call', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(isProduction()).toBe(true);

    vi.stubEnv('NODE_ENV', 'development');
    expect(isProduction()).toBe(false);
  });

  it('disables the canonical redirect only with the literal "true"', () => {
    vi.stubEnv('DISABLE_CANONICAL_REDIRECT', 'true');
    expect(isCanonicalRedirectDisabled()).toBe(true);

    vi.stubEnv('DISABLE_CANONICAL_REDIRECT', '1');
    expect(isCanonicalRedirectDisabled()).toBe(false);
  });

  it('returns the session secret and throws when it is missing or short', () => {
    vi.stubEnv('SESSION_SECRET', VALID_SECRET);
    expect(getSessionSecret()).toBe(VALID_SECRET);

    vi.stubEnv('SESSION_SECRET', 'short');
    expect(() => getSessionSecret()).toThrow(/SESSION_SECRET/);

    vi.stubEnv('SESSION_SECRET', '');
    expect(() => getSessionSecret()).toThrow(/SESSION_SECRET/);
  });

  it('returns the admin credentials only when both are set', () => {
    vi.stubEnv('ADMIN_USERNAME', 'admin');
    vi.stubEnv('ADMIN_PASSWORD_HASH', 'hash');
    expect(getAdminCredentials()).toEqual({
      username: 'admin',
      passwordHash: 'hash',
    });

    vi.stubEnv('ADMIN_PASSWORD_HASH', '');
    expect(getAdminCredentials()).toBeNull();
  });

  it('returns null for a missing cloud name and throws for missing credentials', () => {
    vi.stubEnv('CLOUDINARY_CLOUD_NAME', '');
    expect(getCloudinaryCloudName()).toBeNull();

    vi.stubEnv('CLOUDINARY_CLOUD_NAME', 'demo');
    vi.stubEnv('CLOUDINARY_API_KEY', 'key');
    vi.stubEnv('CLOUDINARY_API_SECRET', '');
    expect(getCloudinaryCloudName()).toBe('demo');
    expect(() => getCloudinaryCredentials()).toThrow(/CLOUDINARY_API_SECRET/);

    vi.stubEnv('CLOUDINARY_API_SECRET', 'secret');
    expect(getCloudinaryCredentials()).toEqual({
      cloudName: 'demo',
      apiKey: 'key',
      apiSecret: 'secret',
    });
  });

  it('treats an empty google verification code as absent', () => {
    vi.stubEnv('GOOGLE_VERIFICATION_CODE', '');
    expect(getGoogleVerificationCode()).toBeUndefined();

    vi.stubEnv('GOOGLE_VERIFICATION_CODE', 'abc');
    expect(getGoogleVerificationCode()).toBe('abc');
  });
});
