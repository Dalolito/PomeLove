'use client';

import { Dictionary } from '@/shared/i18n/dictionary';
import AboutHero from '@/features/about/components/about-hero';
import AboutHappyClients from '@/features/about/components/about-happy-clients';
import AboutExperience from '@/features/about/components/about-experience';
import AboutBreeding from '@/features/about/components/about-breeding';
import AboutCertifications from '@/features/about/components/about-certifications';
import AboutExports from '@/features/about/components/about-exports';
import { useScrollAnimation } from '@/features/about/hooks/use-scroll-animation';

interface AboutContentProps {
  dict: Dictionary;
  locale: string;
}

export default function AboutContent({ dict, locale }: AboutContentProps) {
  useScrollAnimation();

  return (
    <div className="w-full">
      <AboutHero dict={dict} locale={locale} />
      <AboutHappyClients dict={dict} />
      <AboutExperience dict={dict} />
      <AboutBreeding dict={dict} />
      <AboutCertifications dict={dict} />
      <AboutExports dict={dict} />
    </div>
  );
}
