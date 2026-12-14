// no zod here: the client upload hook imports this file

export const MAX_IMAGE_SIZE_MB = 10;
export const MAX_VIDEO_SIZE_MB = 50;
export const BYTES_PER_MB = 1024 * 1024;

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
];

export const UPLOAD_TYPES = ['puppies', 'parents'] as const;

export function getMaxUploadSizeMb(mimeType: string): number {
  return mimeType.startsWith('image/') ? MAX_IMAGE_SIZE_MB : MAX_VIDEO_SIZE_MB;
}

// the puppy gallery plays uploaded videos at one width (a <video> has no srcset) and
// shows their first frame as the main poster and as the thumbnail; uploads
// pre-generate exactly these
export const UPLOADED_VIDEO_WIDTH = 640;
export const UPLOADED_VIDEO_MAIN_POSTER_WIDTH = 960;
export const UPLOADED_VIDEO_THUMBNAIL_POSTER_WIDTH = 320;

// the photo viewer fills the screen: 960 looks blurry on a desktop
export const PHOTO_VIEWER_IMAGE_WIDTH = 1600;

export const VIDEO_FIT_CLASS = {
  cover: 'object-cover',
  contain: 'object-contain',
} as const;

export const PLACEHOLDER_IMAGE_SRC = '/placeholder-puppy.svg';
