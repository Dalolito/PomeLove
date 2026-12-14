import type { Metadata } from 'next';
import FaqList from '@/features/faq/components/faq-list';
import { listFaqItems } from '@/features/faq/faq-items';
import JsonLd from '@/features/seo/components/json-ld';
import { buildPageMetadata } from '@/features/seo/metadata';
import { buildFaqPageSchema } from '@/features/seo/structured-data';
import HomeWhatsAppButton from '@/shared/contact/components/home-whatsapp-button';
import WhatsAppStickyBar from '@/shared/contact/components/whatsapp-sticky-bar';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import { toLocale } from '@/shared/i18n/locales';

type FaqPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: FaqPageProps): Promise<Metadata> {
  const { locale } = await params;
  const dict = await getDictionary(locale);
  const pageMetadata = dict.metadata.faq;

  return buildPageMetadata({
    locale: toLocale(locale),
    path: '/faq',
    title: pageMetadata.title,
    description: pageMetadata.description,
    keywords: pageMetadata.keywords,
  });
}

export default async function FaqPage({ params }: FaqPageProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale);
  const items = listFaqItems(dict);

  return (
    <div className="min-h-screen bg-gray-50">
      <JsonLd data={buildFaqPageSchema(items)} />
      <section className="container mx-auto max-w-3xl px-4 py-12">
        <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
          {dict.faq.title}
        </h1>
        <p className="mb-8 text-lg text-gray-600">{dict.faq.description}</p>
        <FaqList items={items} />
      </section>

      <section className="bg-gradient-to-r from-orange-500 to-red-500 py-16 text-white">
        <div className="container mx-auto max-w-3xl px-4 text-center">
          <h2 className="mb-6 text-3xl font-bold sm:text-4xl">
            {dict.faq.contactTitle}
          </h2>
          <p className="mb-8 text-xl text-orange-100">
            {dict.faq.contactDescription}
          </p>
          <HomeWhatsAppButton dict={dict} />
        </div>
      </section>
      <WhatsAppStickyBar
        href={buildBasicWhatsAppUrl(dict)}
        label={dict.home.whatsappText}
      />
    </div>
  );
}
