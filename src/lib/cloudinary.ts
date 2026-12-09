import { v2 as cloudinary } from 'cloudinary';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return value;
}

// media URL validation fails closed when this returns null
export function getCloudinaryCloudName(): string | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloudName) {
    console.error('CLOUDINARY_CLOUD_NAME is not set: rejecting media URLs');
    return null;
  }
  return cloudName;
}

// configured on first use, so the build does not need the credentials
export function getCloudinary(): typeof cloudinary {
  cloudinary.config({
    cloud_name: requireEnv('CLOUDINARY_CLOUD_NAME'),
    api_key: requireEnv('CLOUDINARY_API_KEY'),
    api_secret: requireEnv('CLOUDINARY_API_SECRET'),
  });
  return cloudinary;
}
