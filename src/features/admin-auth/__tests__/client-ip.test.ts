import { describe, expect, it } from 'vitest';
import { getClientIp } from '@/features/admin-auth/client-ip';

describe('getClientIp', () => {
  it('uses the last x-forwarded-for value, added by the proxy', () => {
    const headers = new Headers({
      'x-forwarded-for': '1.1.1.1, 10.0.0.2,  203.0.113.7 ',
    });

    expect(getClientIp(headers)).toBe('203.0.113.7');
  });

  it('falls back to a fixed key without the header', () => {
    expect(getClientIp(new Headers())).toBe('unknown');
    expect(getClientIp(new Headers({ 'x-forwarded-for': ' ' }))).toBe(
      'unknown'
    );
  });
});
