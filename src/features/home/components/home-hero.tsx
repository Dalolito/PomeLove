import Image from 'next/image';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import ButtonLink from '@/shared/components/ui/button-link';
import HeroMosaic, {
  HERO_MOSAIC_MAIN_SIZES,
  HERO_MOSAIC_SMALL_SIZES,
} from '@/shared/components/ui/hero-mosaic';
import { CLIENT_PHOTO_SOURCES } from '@/shared/config/client-photos';
import type { Dictionary } from '@/shared/i18n/dictionary';
import PhotoViewerTrigger from '@/shared/media/components/photo-viewer-trigger';
import {
  HERO_BREEDING_IMAGE_SRC,
  HERO_CLIENT_PHOTO,
  HERO_MAIN_IMAGE_SRC,
} from '@/features/home/constants';

type HomeHeroProps = {
  locale: string;
  dict: Dictionary;
};

export default function HomeHero({ locale, dict }: HomeHeroProps) {
  return (
    <section className="grid gap-6 md:grid-cols-2 md:items-center md:gap-12">
      <div>
        <h1 className="font-display text-balance text-[34px] font-bold leading-[1.02] tracking-[-0.02em] sm:text-[40px] md:text-[56px] md:leading-none md:tracking-[-0.03em] lg:text-[64px] xl:text-[76px]">
          {dict.header.subtitle}
        </h1>
        <p className="text-muted mt-4 md:mt-6 md:text-[19px]">
          {dict.about.experience.subtitle}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 md:mt-8">
          <ButtonLink href={`/${locale}/catalog`} variant="primary">
            {dict.buttons.search_puppy}
          </ButtonLink>
          <Link
            href={`/${locale}/about`}
            className="text-link hover:text-link-hover inline-flex min-h-11 items-center gap-1 font-bold transition-colors"
          >
            {dict.buttons.about_us}
            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <HeroMosaic
        main={
          <PhotoViewerTrigger src={HERO_MAIN_IMAGE_SRC}>
            <Image
              src={HERO_MAIN_IMAGE_SRC}
              alt={dict.home.heroImageAlt}
              fill
              priority
              sizes={HERO_MOSAIC_MAIN_SIZES}
              className="object-cover object-top"
            />
          </PhotoViewerTrigger>
        }
        top={
          <PhotoViewerTrigger src={CLIENT_PHOTO_SOURCES[HERO_CLIENT_PHOTO]}>
            <Image
              src={CLIENT_PHOTO_SOURCES[HERO_CLIENT_PHOTO]}
              alt={dict.clientPhotos[HERO_CLIENT_PHOTO]}
              fill
              sizes={HERO_MOSAIC_SMALL_SIZES}
              className="object-cover"
            />
          </PhotoViewerTrigger>
        }
        bottom={
          <PhotoViewerTrigger src={HERO_BREEDING_IMAGE_SRC}>
            <Image
              src={HERO_BREEDING_IMAGE_SRC}
              alt={dict.about.breeding.photos.twoPuppies}
              fill
              sizes={HERO_MOSAIC_SMALL_SIZES}
              className="object-cover"
            />
          </PhotoViewerTrigger>
        }
      />
    </section>
  );
}
