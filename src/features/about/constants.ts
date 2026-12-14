import type { ClientPhotoKey } from '@/shared/config/client-photos';
import type { Dictionary } from '@/shared/i18n/dictionary';

export const ABOUT_HERO_PHOTO: ClientPhotoKey = 'womanWithCreamPuppy';
// the one client photo that is not in the about mosaic below
export const ABOUT_HERO_SMALL_PHOTO: ClientPhotoKey = 'twoPuppiesInArms';
export const ABOUT_HERO_VIDEO_URL =
  'https://res.cloudinary.com/dz0bhhsbc/video/upload/v1797215340/pomelove/about/about-hero.mp4';
// the videos are 480 px wide and fill at most a narrow cell, so they never need more
export const SMALL_VIDEO_WIDTH = 480;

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

type BreedingPhotoKey = keyof Dictionary['about']['breeding']['photos'];

export type BreedingMediaItem =
  | { kind: 'photo'; src: string; altKey: BreedingPhotoKey; shape: MosaicShape }
  | { kind: 'video'; url: string; number: number; shape: MosaicShape };

// one large, one tall and six square: 4 rows of 3 on desktop, 6 rows of 2 on the phone
export const BREEDING_MEDIA: BreedingMediaItem[] = [
  {
    kind: 'photo',
    src: '/media/carousel-3/img-2.jpeg',
    altKey: 'puppyOnLawn',
    shape: 'large',
  },
  {
    kind: 'video',
    url: 'https://res.cloudinary.com/dz0bhhsbc/video/upload/v1797215344/pomelove/about/breeding-1.mp4',
    number: 1,
    shape: 'tall',
  },
  {
    kind: 'photo',
    src: '/media/carousel-3/img-4.jpeg',
    altKey: 'twoPuppies',
    shape: 'square',
  },
  {
    kind: 'photo',
    src: '/media/carousel-3/img-3.jpeg',
    altKey: 'puppyOnFrogStool',
    shape: 'square',
  },
  {
    kind: 'video',
    url: 'https://res.cloudinary.com/dz0bhhsbc/video/upload/v1797215347/pomelove/about/breeding-2.mp4',
    number: 2,
    shape: 'square',
  },
  {
    kind: 'photo',
    src: '/media/carousel-2/img-1.jpeg',
    altKey: 'whitePuppy',
    shape: 'square',
  },
  {
    kind: 'photo',
    src: '/media/carousel-2/img-2.jpeg',
    altKey: 'puppyWithPinkBow',
    shape: 'square',
  },
  {
    kind: 'video',
    url: 'https://res.cloudinary.com/dz0bhhsbc/video/upload/v1797215353/pomelove/about/breeding-3.mp4',
    number: 3,
    shape: 'square',
  },
];
// half of the surface section: about 340 px for the large cell, 170 px for the rest
export const BREEDING_LARGE_SIZES =
  '(min-width: 1240px) 340px, (min-width: 768px) 28vw, 100vw';
export const BREEDING_SMALL_SIZES =
  '(min-width: 1240px) 170px, (min-width: 768px) 14vw, 50vw';

export const SECTION_TITLE_CLASS =
  'font-display text-balance text-[26px] font-bold leading-[1.1] md:text-5xl md:leading-[1.05]';
export const SECTION_LEAD_CLASS = 'text-muted mt-3 md:mt-4 md:text-[19px]';
export const SUBSECTION_TITLE_CLASS =
  'font-display text-balance text-xl font-bold md:text-2xl';
