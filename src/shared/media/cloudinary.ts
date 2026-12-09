import 'server-only';

import { v2 as cloudinary } from 'cloudinary';
import {
  getCloudinaryCloudName as getEnvCloudinaryCloudName,
  getCloudinaryCredentials,
} from '@/shared/config/env';

// media URL validation fails closed when this returns null
export function getCloudinaryCloudName(): string | null {
  const cloudName = getEnvCloudinaryCloudName();
  if (!cloudName) {
    console.error('CLOUDINARY_CLOUD_NAME is not set: rejecting media URLs');
    return null;
  }
  return cloudName;
}

// configured on first use, so the build does not need the credentials
export function getCloudinary(): typeof cloudinary {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
  return cloudinary;
}
