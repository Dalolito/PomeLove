export const PLACEHOLDER_IMAGE = '/placeholder-puppy.svg';

// the grid shows 2 columns, then 230 px minimum columns up to 4 in a 1240 px container
export const CARD_IMAGE_SIZES =
  '(min-width: 1240px) 290px, (min-width: 1024px) 33vw, 50vw';
// display widths for Cloudinary images: stored urls are never transformed
export const GALLERY_IMAGE_WIDTHS = [640, 1200] as const;
// one column on mobile, half of the page from lg
export const GALLERY_IMAGE_SIZES = '(min-width: 1024px) 50vw, 100vw';
export const GALLERY_THUMBNAIL_WIDTHS = [200] as const;
export const GALLERY_MODAL_WIDTHS = [1600] as const;
export const PARENT_IMAGE_WIDTHS = [400] as const;
export const ADMIN_ROW_IMAGE_WIDTHS = [160] as const;
export const OG_IMAGE_WIDTH = 1200;
