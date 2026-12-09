import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getPuppyDetailAction } from '@/actions/puppyActions';
import PuppyDetailComponent from '@/components/puppy/PuppyDetailComponent';
import { getLocalizedDescription } from '@/lib/utils/getLocalizedDescription';
import { replaceText } from '@/lib/utils/textUtils';
import { NO_INDEX, buildPageMetadata } from '@/features/seo/metadata';
import { toLocale } from '@/shared/i18n/locales';

async function getDictionary(locale: string) {
  try {
    const dict = await import(`@/dictionaries/${locale}.json`);
    return dict.default;
  } catch {
    const dict = await import('@/dictionaries/es.json');
    return dict.default;
  }
}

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
  const puppyResult = await getPuppyDetailAction(id);

  if (!puppyResult.success || !puppyResult.puppy) {
    return { title: dict.notFound.title, robots: NO_INDEX };
  }

  const puppy = puppyResult.puppy;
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
      url: mainPhoto.url,
      alt: `${puppy.name} - ${category}`,
    },
  });
}

export default async function PuppyDetailPage({
  params,
}: PuppyDetailPageProps) {
  const { locale, id } = await params;
  const dict = await getDictionary(locale);

  const puppyResult = await getPuppyDetailAction(id);

  if (!puppyResult.success || !puppyResult.puppy) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PuppyDetailComponent
        puppy={puppyResult.puppy}
        dict={dict}
        locale={locale}
      />
    </div>
  );
}
