import { jwtVerify, SignJWT, type JWTPayload } from 'jose';
import { getSessionSecret } from '@/shared/config/env';

// edge-safe: imported by the middleware, so no Node APIs here

export const SESSION_COOKIE_NAME = 'admin_session';
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

const SESSION_SUBJECT = 'admin';
const SESSION_ALGORITHM = 'HS256';

export type SessionPayload = JWTPayload & { sub: typeof SESSION_SUBJECT };

function getSessionKey(): Uint8Array {
  return new TextEncoder().encode(getSessionSecret());
}

export async function signSessionToken(): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: SESSION_ALGORITHM })
    .setSubject(SESSION_SUBJECT)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSessionKey());
}

export async function verifySession(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;

  let secret: Uint8Array;
  try {
    secret = getSessionKey();
  } catch (error) {
    console.error(error);
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: [SESSION_ALGORITHM],
      subject: SESSION_SUBJECT,
    });
    return payload as SessionPayload;
  } catch {
    return null;
  }
}
