import Image from 'next/image';
import ButtonLink from '@/shared/components/ui/button-link';
import { CLIENT_PHOTO_SOURCES } from '@/shared/config/client-photos';
import type { Dictionary } from '@/shared/i18n/dictionary';
import {
  ABOUT_HERO_IMAGE_SIZES,
  ABOUT_HERO_PHOTO,
} from '@/features/about/constants';

type AboutHeroProps = {
  locale: string;
  hero: Dictionary['about']['hero'];
  experience: Dictionary['about']['experience'];
  photoAlts: Dictionary['clientPhotos'];
};

export default function AboutHero({
  locale,
  hero,
  experience,
  photoAlts,
}: AboutHeroProps) {
  return (
    <section className="grid gap-6 md:grid-cols-2 md:items-center md:gap-12">
      <div>
        <h1 className="font-display text-balance text-[34px] font-bold leading-[1.02] tracking-[-0.02em] sm:text-[40px] md:text-[56px] md:leading-none md:tracking-[-0.03em] lg:text-[64px]">
          {experience.title}
        </h1>
        <p className="text-muted mt-4 text-pretty md:mt-6 md:text-[19px]">
          {experience.subtitle}
        </p>
        <div className="mt-6 md:mt-8">
          <ButtonLink href={`/${locale}/catalog`} variant="primary">
            {hero.cta}
          </ButtonLink>
        </div>

        <ol className="mt-8 grid gap-6 sm:grid-cols-2 md:mt-10">
          {experience.timeline.map(milestone => (
            <li key={milestone.year} className="border-line border-t pt-4">
              <p className="font-display text-2xl font-bold tabular-nums">
                {milestone.year}
              </p>
              <p className="mt-1 font-bold">{milestone.title}</p>
              <p className="text-muted mt-1 text-pretty text-[15px]">
                {milestone.description}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* the photo goes first on the phone; the h1 stays first in the DOM */}
      <div className="bg-surface md:rounded-image relative order-first aspect-[4/3] overflow-hidden rounded-[20px] md:order-none md:aspect-[4/5]">
        <Image
          src={CLIENT_PHOTO_SOURCES[ABOUT_HERO_PHOTO]}
          alt={photoAlts[ABOUT_HERO_PHOTO]}
          fill
          priority
          sizes={ABOUT_HERO_IMAGE_SIZES}
          className="object-cover"
        />
      </div>
    </section>
  );
}
