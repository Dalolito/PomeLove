import type { ImageLoaderProps } from 'next/image';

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

// for display only: stored urls stay untransformed. Any cloud is accepted
// because the puppy schema only lets our own cloud into the database
export function buildCloudinaryImageUrl(url: string, width: number): string {
  return (
    insertTransformation(url, 'image', `f_auto,q_auto,c_limit,w_${width}`) ??
    url
  );
}

// next/image asks for many widths; rounding them up to this short list keeps each
// photo to at most four Cloudinary transformations (960 covers a 290 px card at 3x)
export const CLOUDINARY_IMAGE_WIDTHS = [320, 480, 640, 960] as const;

export function roundUpToImageWidth(width: number): number {
  return (
    CLOUDINARY_IMAGE_WIDTHS.find(imageWidth => imageWidth >= width) ??
    CLOUDINARY_IMAGE_WIDTHS[CLOUDINARY_IMAGE_WIDTHS.length - 1]
  );
}

// photos come straight from Cloudinary, not through the Next image optimizer
export function cloudinaryImageLoader({
  src,
  width,
}: ImageLoaderProps): string {
  return buildCloudinaryImageUrl(src, roundUpToImageWidth(width));
}

export function isCloudinaryImageUrl(url: string): boolean {
  return buildCloudinaryImageUrl(url, CLOUDINARY_IMAGE_WIDTHS[0]) !== url;
}

// one fixed format for every browser, so each video is generated once and can be
// pre-generated (eager) with exactly these strings: the site urls and the uploads share them
export function buildCloudinaryVideoTransformation(width: number): string {
  return `ac_none,vc_h264,f_mp4,q_auto,c_limit,w_${roundUpToImageWidth(width)}`;
}

export function buildCloudinaryVideoPosterTransformation(
  width: number
): string {
  return `so_0,f_jpg,q_auto,c_limit,w_${roundUpToImageWidth(width)}`;
}

// the first frame of a Cloudinary video as a sized jpg, for thumbnails and the
// poster; null for any other url. Widths round up like the photos (at most 4 per video)
export function buildCloudinaryVideoPosterUrl(
  url: string,
  width: number
): string | null {
  const segments = readPathSegments(url);
  if (!segments) return null;

  const [cloud, resourceType, deliveryType, ...rest] = segments;
  if (resourceType !== 'video' || deliveryType !== DELIVERY_TYPE) return null;
  if (rest.length === 0 || TRANSFORMATION_SEGMENT.test(rest[0])) return null;

  const fileName = FILE_NAME.exec(rest[rest.length - 1]);
  if (!fileName) return null;

  const transformation = buildCloudinaryVideoPosterTransformation(width);
  return [
    `https://${CLOUDINARY_HOST}`,
    cloud,
    resourceType,
    deliveryType,
    transformation,
    ...rest.slice(0, -1),
    `${fileName[1]}.jpg`,
  ].join('/');
}

// a Cloudinary video as an H.264 mp4 at a rounded width (at most 960, the largest
// image width), without its audio track so it cannot be unmuted; any other url
// comes back as it is
export function buildCloudinaryVideoUrl(url: string, width: number): string {
  const transformation = buildCloudinaryVideoTransformation(width);
  return insertTransformation(url, 'video', transformation) ?? url;
}

// undefined when the url is not a Cloudinary image, so no fake srcset is rendered
export function buildCloudinarySrcSet(
  url: string,
  widths: readonly number[]
): string | undefined {
  if (buildCloudinaryImageUrl(url, widths[0]) === url) return undefined;
  return widths
    .map(width => `${buildCloudinaryImageUrl(url, width)} ${width}w`)
    .join(', ');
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

// null unless the url is an untransformed upload of this resource type
function insertTransformation(
  url: string,
  resourceType: CloudinaryResourceType,
  transformation: string
): string | null {
  const segments = readPathSegments(url);
  if (!segments) return null;

  const [cloud, type, deliveryType, ...rest] = segments;
  if (type !== resourceType || deliveryType !== DELIVERY_TYPE) return null;
  if (rest.length === 0 || TRANSFORMATION_SEGMENT.test(rest[0])) return null;

  return [
    `https://${CLOUDINARY_HOST}`,
    cloud,
    type,
    deliveryType,
    transformation,
    ...rest,
  ].join('/');
}

function isResourceType(value: string): value is CloudinaryResourceType {
  return (RESOURCE_TYPES as readonly string[]).includes(value);
}
