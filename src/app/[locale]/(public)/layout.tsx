import type { Metadata } from 'next';
import { use } from 'react';
import HeaderComponent from '@/components/layout/HeaderComponent';
import FooterComponent from '@/components/layout/FooterComponent';
import AnalyticsScripts from '@/features/analytics/components/analytics-scripts';
import PageViewTracker from '@/features/analytics/components/page-view-tracker';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  return {
    title: `${dict.header.title} - ${dict.header.subtitle}`,
    description: dict.header.experience,
    openGraph: {
      title: dict.header.subtitle,
      description: dict.header.experience,
      locale: locale,
    },
  };
}

async function getDictionary(locale: string) {
  try {
    const dict = await import(`@/dictionaries/${locale}.json`);
    return dict.default;
  } catch {
    const dict = await import('@/dictionaries/es.json');
    return dict.default;
  }
}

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
