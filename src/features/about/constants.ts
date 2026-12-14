import type { Dictionary } from '@/shared/i18n/dictionary';

type AboutPhoto<AltKey> = { src: string; altKey: AltKey };

export const ABOUT_HERO_IMAGE_SRC = '/media/carousel-1/img-1.jpeg';
// half the 1240px container on desktop, the full width on the phone
export const ABOUT_HERO_IMAGE_SIZES =
  '(min-width: 1240px) 600px, (min-width: 768px) 50vw, 100vw';

export const CLIENT_PHOTOS: AboutPhoto<
  keyof Dictionary['about']['happyClients']['photos']
>[] = [
  { src: '/media/happy-client-4.jpeg', altKey: 'puppyAtHome' },
  { src: '/media/happy-client-5.jpeg', altKey: 'girlOnBicycle' },
  { src: '/media/happy-client-1.jpeg', altKey: 'manAtPark' },
  { src: '/media/carousel-1/img-7.jpeg', altKey: 'womanAtAirport' },
  { src: '/media/happy-client-3.jpeg', altKey: 'manWithWhitePuppy' },
];
// five columns on desktop, two on the phone
export const CLIENT_PHOTO_SIZES =
  '(min-width: 1240px) 224px, (min-width: 768px) 20vw, 50vw';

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
