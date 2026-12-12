import 'server-only';

import { v2 as cloudinary } from 'cloudinary';
import {
  getCloudinaryCloudName as getEnvCloudinaryCloudName,
  getCloudinaryCredentials,
} from '@/shared/config/env';
import { prisma } from '@/shared/db/client';
import {
  type CloudinaryAsset,
  type CloudinaryResourceType,
  isOwnCloudinaryUrl,
  parseCloudinaryUrl,
} from '@/shared/media/cloudinary-url';

// Admin API limit for delete_resources
const MAX_PUBLIC_IDS_PER_DELETE = 100;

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

// best effort, called only after the database change was committed: it never
// throws, so a Cloudinary failure never fails the save
export async function deleteMediaByUrls(urls: string[]): Promise<void> {
  try {
    const cloudName = getEnvCloudinaryCloudName();
    if (!cloudName) return;

    const ownUrls = findOwnAssets([...new Set(urls)], cloudName);
    if (ownUrls.size === 0) return;

    const referencedUrls = await findReferencedUrls([...ownUrls.keys()]);
    const assets = [...ownUrls]
      .filter(([url]) => !referencedUrls.has(url))
      .map(([, asset]) => asset);
    if (assets.length === 0) return;

    await deleteAssets(getCloudinary(), assets);
  } catch (error) {
    console.error('Error deleting media from Cloudinary:', error);
  }
}

// urls of other hosts or clouds are not ours and are skipped silently
function findOwnAssets(
  urls: string[],
  cloudName: string
): Map<string, CloudinaryAsset> {
  const assets = new Map<string, CloudinaryAsset>();
  for (const url of urls) {
    const asset = parseCloudinaryUrl(url, cloudName);
    if (asset) {
      assets.set(url, asset);
    } else if (isOwnCloudinaryUrl(url, cloudName)) {
      console.warn('Cloudinary url not understood, not deleted:', url);
    }
  }
  return assets;
}

// a url another row still uses must stay in Cloudinary
async function findReferencedUrls(urls: string[]): Promise<Set<string>> {
  const [media, parents] = await Promise.all([
    prisma.puppyMedia.findMany({
      where: { mediaUrl: { in: urls } },
      select: { mediaUrl: true },
    }),
    prisma.puppy.findMany({
      where: {
        OR: [{ fatherImage: { in: urls } }, { motherImage: { in: urls } }],
      },
      select: { fatherImage: true, motherImage: true },
    }),
  ]);

  const parentUrls = parents
    .flatMap(row => [row.fatherImage, row.motherImage])
    .filter((url): url is string => url !== null);
  return new Set([...media.map(row => row.mediaUrl), ...parentUrls]);
}

async function deleteAssets(
  client: typeof cloudinary,
  assets: CloudinaryAsset[]
): Promise<void> {
  for (const [resourceType, publicIds] of groupByResourceType(assets)) {
    for (const batch of splitIntoBatches(publicIds)) {
      try {
        await client.api.delete_resources(batch, {
          resource_type: resourceType,
          type: 'upload',
        });
      } catch (error) {
        console.error(
          `Error deleting ${resourceType} media from Cloudinary:`,
          error
        );
      }
    }
  }
}

function splitIntoBatches(publicIds: string[]): string[][] {
  const batches: string[][] = [];
  for (
    let start = 0;
    start < publicIds.length;
    start += MAX_PUBLIC_IDS_PER_DELETE
  ) {
    batches.push(publicIds.slice(start, start + MAX_PUBLIC_IDS_PER_DELETE));
  }
  return batches;
}

function groupByResourceType(
  assets: CloudinaryAsset[]
): Map<CloudinaryResourceType, string[]> {
  const groups = new Map<CloudinaryResourceType, string[]>();
  for (const { resourceType, publicId } of assets) {
    groups.set(resourceType, [...(groups.get(resourceType) ?? []), publicId]);
  }
  return groups;
}
