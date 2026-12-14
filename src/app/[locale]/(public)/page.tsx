import { use } from 'react';
import type { Metadata } from 'next';
import ButtonLink from '@/shared/components/ui/button-link';
import StatsGrid from '@/shared/components/ui/stats-grid';
import ContactBand from '@/shared/contact/components/contact-band';
import WhatsAppContactActions from '@/shared/contact/components/whatsapp-contact-actions';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';
import WhatsAppStickyBar from '@/shared/contact/components/whatsapp-sticky-bar';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import { toLocale } from '@/shared/i18n/locales';
import PhotoViewerGroup from '@/shared/media/components/photo-viewer-group';
import HomeClientPhotos from '@/features/home/components/home-client-photos';
import HomeHero from '@/features/home/components/home-hero';
import { buildHomeViewerPhotos } from '@/features/home/utils';
import AvailablePuppies from '@/features/puppies/components/available-puppies';
import JsonLd from '@/features/seo/components/json-ld';
import { buildPageMetadata } from '@/features/seo/metadata';
import { buildWebSiteSchema } from '@/features/seo/structured-data';

const HOME_PUPPIES_COUNT = 4;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = await getDictionary(locale);
  const pageMetadata = dict.metadata.home;

  return buildPageMetadata({
    locale: toLocale(locale),
    path: '',
    title: { absolute: pageMetadata.title },
    description: pageMetadata.description,
    keywords: pageMetadata.keywords,
  });
}

export default function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  const dict = use(getDictionary(locale));

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-4 py-8 md:gap-20 md:px-8 md:py-16">
      <JsonLd data={buildWebSiteSchema()} />

      <PhotoViewerGroup
        photos={buildHomeViewerPhotos(dict)}
        labels={dict.media.photoViewer}
      >
        <HomeHero locale={locale} dict={dict} />

        <StatsGrid labels={dict.about.happyClients.stats} />

        <HomeClientPhotos
          locale={locale}
          title={dict.about.happyClients.photosTitle}
          description={dict.about.happyClients.subtitle}
          aboutLabel={dict.buttons.about_us}
          photoAlts={dict.clientPhotos}
        />
      </PhotoViewerGroup>

      <section aria-labelledby="available-now-title">
        <div className="mx-auto mb-8 max-w-2xl text-center md:mb-12">
          <h2
            id="available-now-title"
            className="font-display text-balance text-[26px] font-bold leading-[1.1] md:text-5xl md:leading-[1.05]"
          >
            {dict.home.available_now}
          </h2>
          <p className="text-muted mt-3 md:mt-4 md:text-[19px]">
            {dict.home.availableDescription}
          </p>
        </div>
        <AvailablePuppies
          dict={dict}
          locale={locale}
          maxPuppies={HOME_PUPPIES_COUNT}
          isBelowTheFold
        />
        <div className="mt-8 flex justify-center md:mt-12">
          <ButtonLink href={`/${locale}/catalog`} variant="outline">
            {dict.home.viewAllPuppies}
          </ButtonLink>
        </div>
      </section>

      <ContactBand
        title={dict.home.contactTitle}
        description={dict.home.contactDescription}
      >
        <WhatsAppContactActions
          whatsapp={{
            href: buildBasicWhatsAppUrl(dict),
            label: dict.home.whatsappText,
          }}
          facebookLabel={dict.home.facebookText}
        />
      </ContactBand>
      <WhatsAppStickyBar
        href={buildBasicWhatsAppUrl(dict)}
        label={dict.home.whatsappText}
      />
    </div>
  );
}
