import type { Metadata } from 'next';
import { toLocale } from '@/shared/i18n/locales';
import WhatsAppStickyBar from '@/shared/contact/components/whatsapp-sticky-bar';
import { buildBasicWhatsAppUrl } from '@/shared/contact/whatsapp';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import { replaceText } from '@/shared/i18n/replace-text';
import { listCachedCategories } from '@/features/categories/queries';
import CatalogFilters from '@/features/puppies/components/catalog-filters';
import CatalogHeader from '@/features/puppies/components/catalog-header';
import CatalogViewTracker from '@/features/puppies/components/catalog-view-tracker';
import PuppyGrid from '@/features/puppies/components/puppy-grid';
import { listCachedPuppies } from '@/features/puppies/queries';
import { catalogSearchParamsSchema } from '@/features/puppies/schemas';
import { filterPuppies } from '@/features/puppies/utils';
import JsonLd from '@/features/seo/components/json-ld';
import { buildPageMetadata, buildPageUrl } from '@/features/seo/metadata';
import { buildBreadcrumbSchema } from '@/features/seo/structured-data';

type CatalogPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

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

export default async function CatalogPage({
  params,
  searchParams,
}: CatalogPageProps) {
  const { locale } = await params;
  const dict = await getDictionary(locale);
  const filters = catalogSearchParamsSchema.parse(await searchParams);

  // always the same cache entry: the filters run in memory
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

  const filteredPuppies = filterPuppies(puppies, filters);
  const availableCount = filteredPuppies.filter(
    puppy => puppy.available
  ).length;

  const pageLocale = toLocale(locale);
  const breadcrumb = buildBreadcrumbSchema([
    { name: dict.navigation.home, url: buildPageUrl(pageLocale, '') },
    {
      name: dict.navigation.catalog,
      url: buildPageUrl(pageLocale, '/catalog'),
    },
  ]);

  return (
    <div className="mx-auto max-w-[1240px] px-3 pb-10 pt-8 md:px-8 md:pb-20 md:pt-14">
      <JsonLd data={breadcrumb} />
      <CatalogViewTracker />

      <CatalogHeader dict={dict} />

      <div className="mt-8 md:mt-10">
        <CatalogFilters
          locale={locale}
          filters={filters}
          categories={categories}
          dict={dict}
        />
      </div>

      <h2
        aria-live="polite"
        className="text-muted mt-6 text-center text-[15px] font-bold"
      >
        {availableCount === 0
          ? dict.catalog.resultsCountZero
          : replaceText(dict.catalog.resultsCount, { count: availableCount })}
      </h2>

      <div className="mt-6">
        <PuppyGrid puppies={filteredPuppies} dict={dict} locale={locale} />
      </div>
      <WhatsAppStickyBar
        href={buildBasicWhatsAppUrl(dict)}
        label={dict.home.whatsappText}
      />
    </div>
  );
}
