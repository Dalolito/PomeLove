const UNKNOWN_IP = 'unknown';

// Railway's proxy appends the real client IP at the end of x-forwarded-for;
// earlier values come from the client and can be spoofed
export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get('x-forwarded-for');
  const lastIp = forwardedFor?.split(',').at(-1)?.trim();
  return lastIp || UNKNOWN_IP;
}
