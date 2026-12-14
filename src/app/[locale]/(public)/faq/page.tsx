import type { Metadata } from 'next';
import WhatsAppStickyBar from '@/shared/contact/components/whatsapp-sticky-bar';
import ContactBand from '@/shared/contact/components/contact-band';
import WhatsAppContactActions from '@/shared/contact/components/whatsapp-contact-actions';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import { toLocale } from '@/shared/i18n/locales';
import FaqList from '@/features/faq/components/faq-list';
import { listFaqItems } from '@/features/faq/faq-items';
import JsonLd from '@/features/seo/components/json-ld';
import { buildPageMetadata } from '@/features/seo/metadata';
import { buildFaqPageSchema } from '@/features/seo/structured-data';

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
    <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-4 py-8 md:gap-20 md:px-8 md:py-16">
      <JsonLd data={buildFaqPageSchema(items)} />
      <section className="mx-auto w-full max-w-3xl">
        <h1 className="font-display text-balance text-[34px] font-bold leading-[1.02] tracking-[-0.02em] md:text-[56px] md:leading-none md:tracking-[-0.03em]">
          {dict.faq.title}
        </h1>
        <p className="text-muted mt-4 text-pretty md:mt-6 md:text-[19px]">
          {dict.faq.description}
        </p>
        <div className="mt-8 md:mt-10">
          <FaqList items={items} />
        </div>
      </section>

      <ContactBand
        title={dict.faq.contactTitle}
        description={dict.faq.contactDescription}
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
