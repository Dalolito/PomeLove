import {
  CLIENT_PHOTO_SOURCES,
  type ClientPhotoKey,
} from '@/shared/config/client-photos';
import type { Dictionary } from '@/shared/i18n/dictionary';
import type { ViewerPhoto } from '@/shared/media/types';
import {
  ABOUT_CLIENT_PHOTOS,
  ABOUT_HERO_PHOTO,
  ABOUT_HERO_SMALL_PHOTO,
  BREEDING_MEDIA,
} from '@/features/about/constants';

// every photo of the about page in page order (hero, clients, breeding), for
// the one photo viewer of the page; the videos are not in it
export function buildAboutViewerPhotos(dict: Dictionary): ViewerPhoto[] {
  const toClientPhoto = (key: ClientPhotoKey): ViewerPhoto => ({
    src: CLIENT_PHOTO_SOURCES[key],
    alt: dict.clientPhotos[key],
  });
  const breedingPhotos = BREEDING_MEDIA.flatMap(item =>
    item.kind === 'photo'
      ? [{ src: item.src, alt: dict.about.breeding.photos[item.altKey] }]
      : []
  );

  return [
    toClientPhoto(ABOUT_HERO_PHOTO),
    toClientPhoto(ABOUT_HERO_SMALL_PHOTO),
    ...ABOUT_CLIENT_PHOTOS.map(({ photo }) => toClientPhoto(photo)),
    ...breedingPhotos,
  ];
}
