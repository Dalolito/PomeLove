import { jwtVerify, SignJWT, type JWTPayload } from 'jose';

// edge-safe: imported by the middleware, so no Node APIs here

export const SESSION_COOKIE_NAME = 'admin_session';
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

const SESSION_SUBJECT = 'admin';
const SESSION_ALGORITHM = 'HS256';
const MIN_SECRET_LENGTH = 32;

export type SessionPayload = JWTPayload & { sub: typeof SESSION_SUBJECT };

function getSessionSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(
      `SESSION_SECRET is missing or shorter than ${MIN_SECRET_LENGTH} characters`
    );
  }

  return new TextEncoder().encode(secret);
}

export async function signSessionToken(): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: SESSION_ALGORITHM })
    .setSubject(SESSION_SUBJECT)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSessionSecret());
}

export async function verifySession(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;

  let secret: Uint8Array;
  try {
    secret = getSessionSecret();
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
