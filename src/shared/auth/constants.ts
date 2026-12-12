// ?reason= value the admin forms add when they redirect to the login
export const SESSION_EXPIRED_REASON = 'session_expired';

export function buildAdminLoginPath(locale: string): string {
  return `/${locale}/admin-login`;
}
