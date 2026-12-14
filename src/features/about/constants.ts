import type { ClientPhotoKey } from '@/shared/config/client-photos';
import type { Dictionary } from '@/shared/i18n/dictionary';

type AboutPhoto<AltKey> = { src: string; altKey: AltKey };

export const ABOUT_HERO_PHOTO: ClientPhotoKey = 'womanWithCreamPuppy';
// the one client photo that is not in the about mosaic below
export const ABOUT_HERO_SMALL_PHOTO: ClientPhotoKey = 'twoPuppiesInArms';
export const ABOUT_HERO_VIDEO_URL =
  'https://res.cloudinary.com/dz0bhhsbc/video/upload/v1797215340/pomelove/about/about-hero.mp4';
// the videos are 480 px wide: small cells ask for that, large ones for 960 (never upscaled)
export const SMALL_VIDEO_WIDTH = 480;
export const LARGE_VIDEO_WIDTH = 960;

// large 2x2, tall 1x2, wide 2x1; tallOnPhone is 1x2 on the phone only, so the
// mosaic fills 3 rows of 5 on desktop and 8 rows of 2 on the phone without holes
export type MosaicShape = 'large' | 'tall' | 'wide' | 'square' | 'tallOnPhone';

export const MOSAIC_SHAPE_CLASS: Record<MosaicShape, string> = {
  large: 'col-span-2 row-span-2',
  tall: 'row-span-2',
  wide: 'col-span-2',
  square: '',
  tallOnPhone: 'row-span-2 md:row-span-1',
};

const WIDE_PHOTO_SIZES =
  '(min-width: 1240px) 470px, (min-width: 768px) 40vw, 100vw';
const NARROW_PHOTO_SIZES =
  '(min-width: 1240px) 235px, (min-width: 768px) 20vw, 50vw';

export const MOSAIC_SHAPE_SIZES: Record<MosaicShape, string> = {
  large: WIDE_PHOTO_SIZES,
  tall: NARROW_PHOTO_SIZES,
  wide: WIDE_PHOTO_SIZES,
  square: NARROW_PHOTO_SIZES,
  tallOnPhone: NARROW_PHOTO_SIZES,
};

// every client photo but the hero one (and one more, to keep ten)
export const ABOUT_CLIENT_PHOTOS: {
  photo: ClientPhotoKey;
  shape: MosaicShape;
}[] = [
  { photo: 'puppyAtHome', shape: 'large' },
  { photo: 'puppyInStroller', shape: 'tall' },
  { photo: 'puppiesInJacketArms', shape: 'wide' },
  { photo: 'girlOnBicycle', shape: 'square' },
  { photo: 'manAtPark', shape: 'square' },
  { photo: 'womanAtAirport', shape: 'square' },
  { photo: 'twoPuppiesInCart', shape: 'square' },
  { photo: 'manWithWhitePuppy', shape: 'tallOnPhone' },
  { photo: 'womanInCar', shape: 'square' },
  { photo: 'puppyInPinkOnLawn', shape: 'square' },
];

export const BREEDING_PHOTOS: AboutPhoto<
  keyof Dictionary['about']['breeding']['photos']
>[] = [
  { src: '/media/carousel-3/img-2.jpeg', altKey: 'puppyOnLawn' },
  { src: '/media/carousel-3/img-4.jpeg', altKey: 'twoPuppies' },
];
// two photos in half of the surface section
export const BREEDING_PHOTO_SIZES =
  '(min-width: 1240px) 270px, (min-width: 768px) 25vw, 50vw';

export const SECTION_TITLE_CLASS =
  'font-display text-balance text-[26px] font-bold leading-[1.1] md:text-5xl md:leading-[1.05]';
export const SECTION_LEAD_CLASS = 'text-muted mt-3 md:mt-4 md:text-[19px]';
export const SUBSECTION_TITLE_CLASS =
  'font-display text-balance text-xl font-bold md:text-2xl';
