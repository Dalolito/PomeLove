// hash of a random discarded value: comparing against it when the username is wrong
// keeps the response time the same, so it does not reveal whether the user exists
export const DUMMY_PASSWORD_HASH =
  '$2b$12$ObUzQtVpI7pn/2RXkM8QRuEbXl.PdUg9Mynm8GrrwdeUgZoNvD4ou';

export type LoginErrorCode =
  | 'invalid_credentials'
  | 'server_misconfigured'
  | 'too_many_attempts'
  | 'validation_failed'
  | 'unexpected';

// ?reason= value the admin forms add when they redirect to the login
export const SESSION_EXPIRED_REASON = 'session_expired';
