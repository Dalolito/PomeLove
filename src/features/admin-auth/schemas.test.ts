import { describe, expect, it } from 'vitest';
import { loginSchema } from '@/features/admin-auth/schemas';

describe('loginSchema', () => {
  it('accepts a normal username and password', () => {
    expect(
      loginSchema.safeParse({ username: 'admin', password: 'secret' }).success
    ).toBe(true);
  });

  it('rejects empty fields', () => {
    expect(
      loginSchema.safeParse({ username: '', password: 'secret' }).success
    ).toBe(false);
    expect(
      loginSchema.safeParse({ username: 'admin', password: '' }).success
    ).toBe(false);
  });

  it('rejects absurdly long values', () => {
    const longValue = 'a'.repeat(10_000);

    expect(
      loginSchema.safeParse({ username: longValue, password: 'secret' }).success
    ).toBe(false);
    expect(
      loginSchema.safeParse({ username: 'admin', password: longValue }).success
    ).toBe(false);
  });

  it('rejects values that are not strings', () => {
    expect(
      loginSchema.safeParse({ username: 123, password: 'secret' }).success
    ).toBe(false);
    expect(
      loginSchema.safeParse({ username: 'admin', password: { $ne: '' } })
        .success
    ).toBe(false);
    expect(loginSchema.safeParse(null).success).toBe(false);
  });
});
