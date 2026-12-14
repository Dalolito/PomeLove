export const PLACEHOLDER_IMAGE = '/placeholder-puppy.svg';

// the grid shows 2 columns, then 230 px minimum columns up to 4 in a 1240 px container
export const CARD_IMAGE_SIZES =
  '(min-width: 1240px) 290px, (min-width: 1024px) 33vw, 50vw';
// the card spans 5 rows of the grid and shares them (subgrid); without subgrid
// support (Safari < 16) it stays a column, as before
export const CARD_SUBGRID_CLASS =
  'flex flex-col supports-[grid-template-rows:subgrid]:row-span-5 supports-[grid-template-rows:subgrid]:grid supports-[grid-template-rows:subgrid]:grid-rows-subgrid supports-[grid-template-rows:subgrid]:gap-y-0';
// the gallery is the full width on the phone and half the 1240 px container from md
export const GALLERY_IMAGE_SIZES =
  '(min-width: 1240px) 600px, (min-width: 768px) 50vw, 100vw';
export const GALLERY_THUMBNAIL_SIZES = '(min-width: 768px) 80px, 64px';
// two parent photos side by side, up to 280 px each
export const PARENT_IMAGE_SIZES = '(min-width: 768px) 280px, 50vw';
export const ADMIN_ROW_IMAGE_WIDTHS = [160] as const;
export const OG_IMAGE_WIDTH = 1200;
// past either limit the description starts folded to six lines with a "read more";
// about six lines of the summary column on a 390 px phone
export const DESCRIPTION_PREVIEW_MAX_CHARS = 280;
export const DESCRIPTION_PREVIEW_MAX_LINES = 6;
