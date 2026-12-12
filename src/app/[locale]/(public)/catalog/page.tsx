import { Suspense } from 'react';
import type { Metadata } from 'next';
import { toLocale } from '@/shared/i18n/locales';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import { listCachedCategories } from '@/features/categories/queries';
import CatalogContent from '@/features/puppies/components/catalog-content';
import { listCachedPuppies } from '@/features/puppies/queries';
import JsonLd from '@/features/seo/components/json-ld';
import { buildPageMetadata, buildPageUrl } from '@/features/seo/metadata';
import { buildBreadcrumbSchema } from '@/features/seo/structured-data';

interface CatalogPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = await getDictionary(locale);
  const pageMetadata = dict.metadata.catalog;

  return buildPageMetadata({
    locale: toLocale(locale),
    path: '/catalog',
    title: pageMetadata.title,
    description: pageMetadata.description,
    keywords: pageMetadata.keywords,
  });
}

export default async function CatalogPage({ params }: CatalogPageProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  const [puppies, categories] = await Promise.all([
    listCachedPuppies().catch(error => {
      console.error('Error getting all puppies:', error);
      return [];
    }),
    listCachedCategories().catch(error => {
      console.error('Error getting categories:', error);
      return [];
    }),
  ]);

  const pageLocale = toLocale(locale);
  const breadcrumb = buildBreadcrumbSchema([
    { name: dict.navigation.home, url: buildPageUrl(pageLocale, '') },
    {
      name: dict.navigation.catalog,
      url: buildPageUrl(pageLocale, '/catalog'),
    },
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <JsonLd data={breadcrumb} />
      <Suspense
        fallback={
          <div className="flex items-center justify-center p-8">
            <div className="flex items-center gap-3">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-red-500 border-t-transparent"></div>
              <span className="text-gray-600">{dict.catalog.loading}</span>
            </div>
          </div>
        }
      >
        <CatalogContent
          initialPuppies={puppies}
          categories={categories}
          dict={dict}
          locale={locale}
        />
      </Suspense>
    </div>
  );
}
