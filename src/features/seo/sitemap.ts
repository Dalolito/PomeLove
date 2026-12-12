import type { MetadataRoute } from 'next';
import { buildLanguageAlternates, buildPageUrl } from '@/features/seo/metadata';
import { SUPPORTED_LOCALES } from '@/shared/i18n/locales';

export type SitemapPuppy = {
  id: string | number;
  updatedAt: string;
};

const STATIC_PATHS = ['', '/catalog', '/about', '/faq'];

function buildEntries(
  path: string,
  lastModified?: string
): MetadataRoute.Sitemap {
  const languages = buildLanguageAlternates(path);
  return SUPPORTED_LOCALES.map(locale => ({
    url: buildPageUrl(locale, path),
    ...(lastModified && { lastModified }),
    alternates: { languages },
  }));
}

async function listPuppiesSafely(
  listPuppies: () => Promise<SitemapPuppy[]>
): Promise<SitemapPuppy[]> {
  try {
    return await listPuppies();
  } catch (error) {
    console.error('sitemap_puppies_failed', error);
    return [];
  }
}

export async function buildSitemapEntries(
  listPuppies: () => Promise<SitemapPuppy[]>
): Promise<MetadataRoute.Sitemap> {
  const puppies = await listPuppiesSafely(listPuppies);
  return [
    ...STATIC_PATHS.flatMap(path => buildEntries(path)),
    ...puppies.flatMap(puppy =>
      buildEntries(`/puppy/${puppy.id}`, puppy.updatedAt)
    ),
  ];
}
