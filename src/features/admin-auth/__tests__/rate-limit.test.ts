import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// a fresh module per test, so the in-memory counters never leak between tests
async function loadRateLimit() {
  vi.resetModules();
  return import('@/features/admin-auth/rate-limit');
}

const IP = '203.0.113.7';

describe('login rate limit', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('still allows an attempt after 4 failures', async () => {
    const { isBlocked, registerFailure } = await loadRateLimit();

    for (let attempt = 0; attempt < 4; attempt++) registerFailure(IP);

    expect(isBlocked(IP)).toBe(false);
  });

  it('blocks the sixth attempt after 5 failures', async () => {
    const { isBlocked, registerFailure, MAX_FAILED_ATTEMPTS } =
      await loadRateLimit();

    for (let attempt = 0; attempt < MAX_FAILED_ATTEMPTS; attempt++) {
      expect(isBlocked(IP)).toBe(false);
      registerFailure(IP);
    }

    expect(isBlocked(IP)).toBe(true);
    expect(isBlocked('198.51.100.1')).toBe(false);
  });

  it('releases the block when the window ends', async () => {
    const { isBlocked, registerFailure, ATTEMPT_WINDOW_MS } =
      await loadRateLimit();
    for (let attempt = 0; attempt < 5; attempt++) registerFailure(IP);

    vi.advanceTimersByTime(ATTEMPT_WINDOW_MS - 1);
    expect(isBlocked(IP)).toBe(true);

    vi.advanceTimersByTime(1);
    expect(isBlocked(IP)).toBe(false);
  });

  it('starts a new count after the window ends', async () => {
    const { isBlocked, registerFailure, ATTEMPT_WINDOW_MS } =
      await loadRateLimit();
    for (let attempt = 0; attempt < 4; attempt++) registerFailure(IP);

    vi.advanceTimersByTime(ATTEMPT_WINDOW_MS);
    registerFailure(IP);

    expect(isBlocked(IP)).toBe(false);
  });

  it('clearFailures resets the count', async () => {
    const { clearFailures, isBlocked, registerFailure } = await loadRateLimit();
    for (let attempt = 0; attempt < 5; attempt++) registerFailure(IP);

    clearFailures(IP);

    expect(isBlocked(IP)).toBe(false);
  });

  it('forgets the oldest IP when too many are tracked', async () => {
    const { isBlocked, registerFailure, MAX_TRACKED_IPS } =
      await loadRateLimit();
    const oldestIp = 'oldest';
    const newestIp = 'newest';
    for (let attempt = 0; attempt < 5; attempt++) {
      registerFailure(oldestIp);
      registerFailure(newestIp);
    }

    for (let index = 0; index < MAX_TRACKED_IPS - 1; index++) {
      registerFailure(`filler-${index}`);
    }

    expect(isBlocked(oldestIp)).toBe(false);
    expect(isBlocked(newestIp)).toBe(true);
  });
});
