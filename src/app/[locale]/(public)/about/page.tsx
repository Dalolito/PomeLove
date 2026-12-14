import type { Metadata } from 'next';
import ButtonLink from '@/shared/components/ui/button-link';
import ContactBand from '@/shared/contact/components/contact-band';
import WhatsAppStickyBar from '@/shared/contact/components/whatsapp-sticky-bar';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import { toLocale } from '@/shared/i18n/locales';
import PhotoViewerGroup from '@/shared/media/components/photo-viewer-group';
import AboutBreeding from '@/features/about/components/about-breeding';
import AboutCertifications from '@/features/about/components/about-certifications';
import AboutExports from '@/features/about/components/about-exports';
import AboutHappyClients from '@/features/about/components/about-happy-clients';
import AboutHero from '@/features/about/components/about-hero';
import { buildAboutViewerPhotos } from '@/features/about/utils';
import { buildPageMetadata } from '@/features/seo/metadata';

type AboutPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: AboutPageProps): Promise<Metadata> {
  const { locale } = await params;
  const dict = await getDictionary(locale);
  const pageMetadata = dict.metadata.about;

  return buildPageMetadata({
    locale: toLocale(locale),
    path: '/about',
    title: pageMetadata.title,
    description: pageMetadata.description,
    keywords: pageMetadata.keywords,
  });
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale);
  const about = dict.about;

  return (
    <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-4 py-8 md:gap-20 md:px-8 md:py-16">
      <PhotoViewerGroup
        photos={buildAboutViewerPhotos(dict)}
        labels={dict.media.photoViewer}
      >
        <AboutHero
          locale={locale}
          hero={about.hero}
          experience={about.experience}
          photoAlts={dict.clientPhotos}
          videos={about.videos}
          videoLabels={dict.media.video}
        />
        <AboutHappyClients
          happyClients={about.happyClients}
          photoAlts={dict.clientPhotos}
        />
        <AboutBreeding
          breeding={about.breeding}
          videos={about.videos}
          videoLabels={dict.media.video}
        />
      </PhotoViewerGroup>
      <AboutCertifications certifications={about.certifications} />
      <AboutExports exports={about.exports} />

      <ContactBand
        title={about.exports.cta.title}
        description={about.exports.cta.description}
      >
        <ButtonLink href={`/${locale}/catalog`} variant="on-dark">
          {about.hero.cta}
        </ButtonLink>
      </ContactBand>

      <WhatsAppStickyBar
        href={buildBasicWhatsAppUrl(dict)}
        label={dict.home.whatsappText}
      />
    </div>
  );
}
