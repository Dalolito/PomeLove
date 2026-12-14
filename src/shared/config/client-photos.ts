import type { Dictionary } from '@/shared/i18n/dictionary';

export type ClientPhotoKey = keyof Dictionary['clientPhotos'];

// photos of clients with their puppies; each key is also the key of its alt text
// in the clientPhotos group of the dictionaries
export const CLIENT_PHOTO_SOURCES: Record<ClientPhotoKey, string> = {
  womanWithCreamPuppy: '/media/carousel-1/img-1.jpeg',
  manAtPark: '/media/happy-client-1.jpeg',
  twoPuppiesInArms: '/media/happy-client-2.jpeg',
  manWithWhitePuppy: '/media/happy-client-3.jpeg',
  puppyAtHome: '/media/happy-client-4.jpeg',
  girlOnBicycle: '/media/happy-client-5.jpeg',
  womanInCar: '/media/carousel-1/img-6.jpeg',
  womanAtAirport: '/media/carousel-1/img-7.jpeg',
  puppiesInJacketArms: '/media/carousel-3/img-1.jpeg',
  puppyInPinkOnLawn: '/media/carousel-3/img-5.jpeg',
  twoPuppiesInCart: '/media/sended-dog-1.jpeg',
  puppyInStroller: '/media/sended-dog-5.jpeg',
};
