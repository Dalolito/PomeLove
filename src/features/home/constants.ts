import type { ClientPhotoKey } from '@/shared/config/client-photos';

export const HERO_MAIN_IMAGE_SRC = '/media/carousel-2/img-1.jpeg';
export const HERO_BREEDING_IMAGE_SRC = '/media/carousel-3/img-4.jpeg';
export const HERO_CLIENT_PHOTO: ClientPhotoKey = 'twoPuppiesInCart';
// the main photo: 1.35fr of the half 1240px container on desktop, 2fr on the phone
export const HERO_MAIN_IMAGE_SIZES =
  '(min-width: 1240px) 340px, (min-width: 768px) 30vw, 66vw';
export const HERO_SMALL_IMAGE_SIZES =
  '(min-width: 1240px) 250px, (min-width: 768px) 22vw, 33vw';

// eight in the phone strip, the first six in the desktop row;
// the hero client photo is left out so no photo repeats on the page
export const HOME_CLIENT_PHOTOS: ClientPhotoKey[] = [
  'puppyAtHome',
  'girlOnBicycle',
  'manAtPark',
  'womanAtAirport',
  'puppyInStroller',
  'manWithWhitePuppy',
  'womanInCar',
  'puppiesInJacketArms',
];
export const HOME_CLIENT_PHOTOS_ON_DESKTOP = 6;
export const HOME_CLIENT_PHOTO_SIZES =
  '(min-width: 1240px) 190px, (min-width: 768px) 16vw, 150px';
