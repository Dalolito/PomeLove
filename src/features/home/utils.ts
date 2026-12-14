import { CLIENT_PHOTO_SOURCES } from '@/shared/config/client-photos';
import type { Dictionary } from '@/shared/i18n/dictionary';
import type { ViewerPhoto } from '@/shared/media/types';
import {
  HERO_BREEDING_IMAGE_SRC,
  HERO_CLIENT_PHOTO,
  HERO_MAIN_IMAGE_SRC,
  HOME_CLIENT_PHOTOS,
} from '@/features/home/constants';

// the hero photos and the client strip, for the one photo viewer of the home page
export function buildHomeViewerPhotos(dict: Dictionary): ViewerPhoto[] {
  return [
    { src: HERO_MAIN_IMAGE_SRC, alt: dict.home.heroImageAlt },
    {
      src: CLIENT_PHOTO_SOURCES[HERO_CLIENT_PHOTO],
      alt: dict.clientPhotos[HERO_CLIENT_PHOTO],
    },
    {
      src: HERO_BREEDING_IMAGE_SRC,
      alt: dict.about.breeding.photos.twoPuppies,
    },
    ...HOME_CLIENT_PHOTOS.map(photo => ({
      src: CLIENT_PHOTO_SOURCES[photo],
      alt: dict.clientPhotos[photo],
    })),
  ];
}
