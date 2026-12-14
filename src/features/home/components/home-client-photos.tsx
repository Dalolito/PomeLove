import Image from 'next/image';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { CLIENT_PHOTO_SOURCES } from '@/shared/config/client-photos';
import type { Dictionary } from '@/shared/i18n/dictionary';
import PhotoViewerTrigger from '@/shared/media/components/photo-viewer-trigger';
import {
  HOME_CLIENT_PHOTO_SIZES,
  HOME_CLIENT_PHOTOS,
  HOME_CLIENT_PHOTOS_ON_DESKTOP,
} from '@/features/home/constants';

type HomeClientPhotosProps = {
  locale: string;
  title: string;
  description: string;
  aboutLabel: string;
  photoAlts: Dictionary['clientPhotos'];
};

const TITLE_ID = 'happy-clients-title';

export default function HomeClientPhotos({
  locale,
  title,
  description,
  aboutLabel,
  photoAlts,
}: HomeClientPhotosProps) {
  const aboutLink = (
    <Link
      href={`/${locale}/about`}
      className="text-link hover:text-link-hover inline-flex min-h-11 shrink-0 items-center gap-1 font-bold transition-colors"
    >
      {aboutLabel}
      <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
    </Link>
  );

  return (
    <section aria-labelledby={TITLE_ID}>
      <div className="mb-6 flex items-end justify-between gap-6 md:mb-8">
        <div className="max-w-2xl">
          <h2
            id={TITLE_ID}
            className="font-display text-balance text-[26px] font-bold leading-[1.1] md:text-5xl md:leading-[1.05]"
          >
            {title}
          </h2>
          <p className="text-muted mt-3 text-pretty md:mt-4 md:text-[19px]">
            {description}
          </p>
        </div>
        <div className="hidden md:block">{aboutLink}</div>
      </div>

      {/* a strip that scrolls sideways to the screen edge on the phone, a row of six from md */}
      <ul
        tabIndex={0}
        aria-labelledby={TITLE_ID}
        className="-mr-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pr-4 [scrollbar-width:none] md:mr-0 md:grid md:grid-cols-6 md:overflow-visible md:pr-0 [&::-webkit-scrollbar]:hidden"
      >
        {HOME_CLIENT_PHOTOS.map((photo, index) => (
          <li
            key={photo}
            className={`bg-surface relative aspect-[3/4] w-[150px] shrink-0 snap-start overflow-hidden rounded-2xl md:w-auto ${index >= HOME_CLIENT_PHOTOS_ON_DESKTOP ? 'md:hidden' : ''}`}
          >
            <PhotoViewerTrigger src={CLIENT_PHOTO_SOURCES[photo]}>
              <Image
                src={CLIENT_PHOTO_SOURCES[photo]}
                alt={photoAlts[photo]}
                fill
                sizes={HOME_CLIENT_PHOTO_SIZES}
                className="object-cover"
              />
            </PhotoViewerTrigger>
          </li>
        ))}
      </ul>
      <div className="mt-4 md:hidden">{aboutLink}</div>
    </section>
  );
}
