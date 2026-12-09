import { use } from 'react';
import HeaderComponent from '@/components/layout/HeaderComponent';
import FooterComponent from '@/components/layout/FooterComponent';
import AnalyticsScripts from '@/shared/analytics/components/analytics-scripts';
import PageViewTracker from '@/shared/analytics/components/page-view-tracker';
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
    <div className="flex min-h-screen flex-col">
      <JsonLd data={buildOrganizationSchema()} />

      {/* Header with navigation and hamburger menu */}
      <HeaderComponent
        title={dict.header.title}
        currentLocale={locale}
        dict={dict}
      />

      {/* Main content for each page */}
      <main className="flex-1">{children}</main>

      {/* Footer with contact info and social media */}
      <FooterComponent
        title={dict.header.title}
        currentLocale={locale}
        dict={dict}
      />

      <AnalyticsScripts />
      <PageViewTracker />
    </div>
  );
}
