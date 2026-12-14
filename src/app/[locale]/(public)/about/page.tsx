import { Suspense } from 'react';
import type { Metadata } from 'next';
import AboutContent from '@/features/about/components/about-content';
import { buildPageMetadata } from '@/features/seo/metadata';
import { toLocale } from '@/shared/i18n/locales';
import WhatsAppStickyBar from '@/shared/contact/components/whatsapp-sticky-bar';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';
import { getDictionary } from '@/shared/i18n/get-dictionary';

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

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

  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-red-500 border-t-transparent"></div>
              <span className="text-gray-600">Cargando...</span>
            </div>
          </div>
        }
      >
        <AboutContent dict={dict} locale={locale} />
      </Suspense>
      <WhatsAppStickyBar
        href={buildBasicWhatsAppUrl(dict)}
        label={dict.home.whatsappText}
      />
    </div>
  );
}
