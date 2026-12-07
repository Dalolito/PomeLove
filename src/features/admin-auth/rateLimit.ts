// in memory: Railway runs a single instance, and a restart clears the counters

export const MAX_FAILED_ATTEMPTS = 5;
export const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
export const MAX_TRACKED_IPS = 10_000;

type AttemptWindow = { failures: number; windowStartedAt: number };

const attemptsByIp = new Map<string, AttemptWindow>();

function getActiveWindow(ip: string): AttemptWindow | null {
  const attempts = attemptsByIp.get(ip);
  if (!attempts) return null;

  if (Date.now() - attempts.windowStartedAt >= ATTEMPT_WINDOW_MS) {
    attemptsByIp.delete(ip);
    return null;
  }
  return attempts;
}

export function isBlocked(ip: string): boolean {
  const attempts = getActiveWindow(ip);
  return attempts !== null && attempts.failures >= MAX_FAILED_ATTEMPTS;
}

export function registerFailure(ip: string): void {
  const attempts = getActiveWindow(ip);
  if (attempts) {
    attempts.failures += 1;
    return;
  }

  attemptsByIp.set(ip, { failures: 1, windowStartedAt: Date.now() });

  // a Map keeps insertion order, so the first key is the oldest window
  if (attemptsByIp.size > MAX_TRACKED_IPS) {
    const oldestIp = attemptsByIp.keys().next().value;
    if (oldestIp !== undefined) attemptsByIp.delete(oldestIp);
  }
}

export function clearFailures(ip: string): void {
  attemptsByIp.delete(ip);
}
