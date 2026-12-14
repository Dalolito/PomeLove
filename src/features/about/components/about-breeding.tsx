import Image from 'next/image';
import type { Dictionary } from '@/shared/i18n/dictionary';
import AboutCheckList from '@/features/about/components/about-check-list';
import {
  BREEDING_PHOTO_SIZES,
  BREEDING_PHOTOS,
  SECTION_LEAD_CLASS,
  SECTION_TITLE_CLASS,
} from '@/features/about/constants';

type AboutBreedingProps = {
  breeding: Dictionary['about']['breeding'];
};

export default function AboutBreeding({ breeding }: AboutBreedingProps) {
  return (
    <section className="bg-surface grid gap-8 rounded-[20px] p-5 md:grid-cols-2 md:items-center md:gap-12 md:rounded-[28px] md:p-12">
      <div>
        <h2 className={SECTION_TITLE_CLASS}>{breeding.title}</h2>
        <p className={`${SECTION_LEAD_CLASS} mb-6 text-pretty md:mb-8`}>
          {breeding.subtitle}
        </p>
        <AboutCheckList items={breeding.features} />
      </div>

      <div className="grid grid-cols-2 gap-3 md:gap-4">
        {BREEDING_PHOTOS.map(photo => (
          <div
            key={photo.src}
            className="bg-card relative aspect-[3/4] overflow-hidden rounded-2xl md:rounded-[20px]"
          >
            <Image
              src={photo.src}
              alt={breeding.photos[photo.altKey]}
              fill
              sizes={BREEDING_PHOTO_SIZES}
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
