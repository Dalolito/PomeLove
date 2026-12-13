import { use } from 'react';
import Header from '@/shared/components/layout/header';
import Footer from '@/shared/components/layout/footer';
import AnalyticsScripts from '@/shared/analytics/components/analytics-scripts';
import PageViewTracker from '@/shared/analytics/components/page-view-tracker';
import WhatsAppStickyBar from '@/shared/contact/components/whatsapp-sticky-bar';
import JsonLd from '@/features/seo/components/json-ld';
import { buildOrganizationSchema } from '@/features/seo/structured-data';
import { getDictionary } from '@/shared/i18n/get-dictionary';

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  const dict = use(getDictionary(locale));

  return (
    <div className="flex min-h-screen flex-col pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-0">
      <JsonLd data={buildOrganizationSchema()} />
      <a
        href="#main-content"
        className="focus:bg-ink focus:text-on-dark sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:px-5 focus:py-3 focus:font-bold"
      >
        {dict.navigation.skipToContent}
      </a>
      <Header locale={locale} dict={dict} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer locale={locale} dict={dict} />
      <WhatsAppStickyBar dict={dict} />

      <AnalyticsScripts />
      <PageViewTracker />
    </div>
  );
}
