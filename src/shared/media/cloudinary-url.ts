const CLOUDINARY_HOST = 'res.cloudinary.com';
const RESOURCE_TYPES = ['image', 'video'] as const;
const DELIVERY_TYPE = 'upload';
const VERSION_SEGMENT = /^v\d+$/;
// e.g. c_fill,w_300 or q_auto: we never store transformed urls
const TRANSFORMATION_SEGMENT = /,|^[a-z]{1,3}_/;
const FILE_NAME = /^(.+)\.([a-z0-9]+)$/i;

export type CloudinaryResourceType = (typeof RESOURCE_TYPES)[number];

export type CloudinaryAsset = {
  resourceType: CloudinaryResourceType;
  publicId: string;
};

export function isOwnCloudinaryUrl(url: string, cloudName: string): boolean {
  return url.startsWith(`https://${CLOUDINARY_HOST}/${cloudName}/`);
}

// the public id is always read from the stored url: the upload sends public_id
// and folder together, so the real id may repeat the folder
export function parseCloudinaryUrl(
  url: string,
  cloudName: string
): CloudinaryAsset | null {
  const segments = readPathSegments(url);
  if (!segments) return null;

  const [cloud, resourceType, deliveryType, ...rest] = segments;
  if (cloud !== cloudName || deliveryType !== DELIVERY_TYPE) return null;
  if (!isResourceType(resourceType)) return null;

  const assetPath = VERSION_SEGMENT.test(rest[0] ?? '') ? rest.slice(1) : rest;
  if (assetPath.length === 0) return null;
  if (assetPath.some(segment => VERSION_SEGMENT.test(segment))) return null;
  if (TRANSFORMATION_SEGMENT.test(assetPath[0])) return null;

  const fileName = FILE_NAME.exec(assetPath[assetPath.length - 1]);
  if (!fileName) return null;

  const publicId = [...assetPath.slice(0, -1), fileName[1]].join('/');
  return { resourceType, publicId };
}

// only plain https urls on the Cloudinary host; a url the parser would have to
// normalize (dot segments, upper case host) is not one we stored
function readPathSegments(url: string): string[] | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (parsed.href !== url) return null;
  if (parsed.protocol !== 'https:' || parsed.host !== CLOUDINARY_HOST) {
    return null;
  }
  if (parsed.search || parsed.hash || parsed.pathname.includes('%')) {
    return null;
  }

  const segments = parsed.pathname.slice(1).split('/');
  return segments.every(segment => segment !== '') ? segments : null;
}

function isResourceType(value: string): value is CloudinaryResourceType {
  return (RESOURCE_TYPES as readonly string[]).includes(value);
}
