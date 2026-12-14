import Image from 'next/image';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import ButtonLink from '@/shared/components/ui/button-link';
import type { Dictionary } from '@/shared/i18n/dictionary';

type HomeHeroProps = {
  locale: string;
  dict: Dictionary;
};

const HERO_IMAGE_SRC = '/media/carousel-2/img-1.jpeg';
// half the 1240px container on desktop, the full width on the phone
const HERO_IMAGE_SIZES =
  '(min-width: 1240px) 600px, (min-width: 768px) 50vw, 100vw';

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

      {/* the photo goes first on the phone; the h1 stays first in the DOM */}
      <div className="bg-surface md:rounded-image relative order-first aspect-[4/3] overflow-hidden rounded-[20px] md:order-none md:aspect-square">
        <Image
          src={HERO_IMAGE_SRC}
          alt={dict.home.heroImageAlt}
          fill
          priority
          sizes={HERO_IMAGE_SIZES}
          className="object-cover object-top"
        />
      </div>
    </section>
  );
}
