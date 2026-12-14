import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import PuppyDetail from '@/features/puppies/components/puppy-detail';
import { getCachedPuppyDetail } from '@/features/puppies/queries';
import { puppyRouteIdSchema } from '@/features/puppies/schemas';
import type { PuppyDetailData } from '@/features/puppies/types';
import { OG_IMAGE_WIDTH } from '@/features/puppies/constants';
import { getLocalizedDescription } from '@/features/puppies/utils';
import { replaceText } from '@/shared/i18n/replace-text';
import JsonLd from '@/features/seo/components/json-ld';
import { buildPageMetadata, buildPageUrl } from '@/features/seo/metadata';
import { buildBreadcrumbSchema } from '@/features/seo/structured-data';
import { toLocale } from '@/shared/i18n/locales';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import { buildCloudinaryImageUrl } from '@/shared/media/cloudinary-url';

interface PuppyDetailPageProps {
  params: Promise<{
    locale: string;
    id: string;
  }>;
}

export async function generateMetadata({
  params,
}: PuppyDetailPageProps): Promise<Metadata> {
  const { locale, id } = await params;
  const dict = await getDictionary(locale);
  const puppy = await findPuppy(id);

  if (!puppy) {
    // Next adds the noindex robots meta to the 404 response
    return { title: dict.notFound.title };
  }

  const puppyMetadata = dict.metadata.puppy;
  const category = puppy.category?.name || dict.utils.fallbacks.noCategory;
  const summary =
    getLocalizedDescription(puppy, locale).substring(0, 150) + '...';
  const mainPhoto = puppy.media.find(media => media.type === 'image');

  return buildPageMetadata({
    locale: toLocale(locale),
    path: `/puppy/${id}`,
    title: replaceText(puppyMetadata.titleTemplate, {
      name: puppy.name,
      category,
    }),
    description: replaceText(puppyMetadata.descriptionTemplate, {
      category,
      description: summary,
    }),
    keywords: replaceText(puppyMetadata.keywordsTemplate, {
      name: puppy.name,
      category,
    }),
    image: mainPhoto && {
      url: buildCloudinaryImageUrl(mainPhoto.url, OG_IMAGE_WIDTH),
      alt: `${puppy.name} - ${category}`,
    },
  });
}

export default async function PuppyDetailPage({
  params,
}: PuppyDetailPageProps) {
  const { locale, id } = await params;
  const dict = await getDictionary(locale);

  const puppy = await findPuppy(id);

  if (!puppy) {
    notFound();
  }

  // the same trail as the visible breadcrumb in PuppyDetailHeader
  const pageLocale = toLocale(locale);
  const breadcrumb = buildBreadcrumbSchema([
    { name: dict.navigation.home, url: buildPageUrl(pageLocale, '') },
    {
      name: dict.navigation.catalog,
      url: buildPageUrl(pageLocale, '/catalog'),
    },
    { name: puppy.name, url: buildPageUrl(pageLocale, `/puppy/${id}`) },
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <JsonLd data={breadcrumb} />
      <PuppyDetail puppy={puppy} dict={dict} locale={locale} />
    </div>
  );
}

// an id that is not a plain positive integer is a 404 without reading the database;
// a failed read renders the 404 too, as it did before
async function findPuppy(id: string): Promise<PuppyDetailData | null> {
  const parsedId = puppyRouteIdSchema.safeParse(id);
  if (!parsedId.success) return null;

  return getCachedPuppyDetail(parsedId.data).catch(error => {
    console.error('Error getting puppy detail:', error);
    return null;
  });
}
