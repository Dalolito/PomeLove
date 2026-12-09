import 'server-only';
import { z } from 'zod';

// the only module that reads process.env. Values are read and validated when a
// function is called, never on import, so the build works without variables.
// Every read is a static property access, which the edge runtime requires.

const MIN_SESSION_SECRET_LENGTH = 32;

const presentString = z.string().min(1);

function readOptional(value: string | undefined): string | null {
  const parsed = presentString.safeParse(value);
  return parsed.success ? parsed.data : null;
}

function readRequired(name: string, value: string | undefined): string {
  const parsed = readOptional(value);
  if (!parsed) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return parsed;
}

export type AdminCredentials = {
  username: string;
  passwordHash: string;
};

export type CloudinaryCredentials = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development';
}

export function isCanonicalRedirectDisabled(): boolean {
  return process.env.DISABLE_CANONICAL_REDIRECT === 'true';
}

export function getSessionSecret(): string {
  const secret = z
    .string()
    .min(MIN_SESSION_SECRET_LENGTH)
    .safeParse(process.env.SESSION_SECRET);

  if (!secret.success) {
    throw new Error(
      `SESSION_SECRET is missing or shorter than ${MIN_SESSION_SECRET_LENGTH} characters`
    );
  }
  return secret.data;
}

export function getAdminCredentials(): AdminCredentials | null {
  const username = readOptional(process.env.ADMIN_USERNAME);
  const passwordHash = readOptional(process.env.ADMIN_PASSWORD_HASH);
  return username && passwordHash ? { username, passwordHash } : null;
}

export function getCloudinaryCloudName(): string | null {
  return readOptional(process.env.CLOUDINARY_CLOUD_NAME);
}

export function getCloudinaryCredentials(): CloudinaryCredentials {
  return {
    cloudName: readRequired(
      'CLOUDINARY_CLOUD_NAME',
      process.env.CLOUDINARY_CLOUD_NAME
    ),
    apiKey: readRequired('CLOUDINARY_API_KEY', process.env.CLOUDINARY_API_KEY),
    apiSecret: readRequired(
      'CLOUDINARY_API_SECRET',
      process.env.CLOUDINARY_API_SECRET
    ),
  };
}

export function getGoogleVerificationCode(): string | undefined {
  return readOptional(process.env.GOOGLE_VERIFICATION_CODE) ?? undefined;
}
