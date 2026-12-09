import type { MetadataRoute } from 'next';
import { unstable_cache } from 'next/cache';
import { listPuppiesForSitemap } from '@/features/seo/queries';
import { buildSitemapEntries } from '@/features/seo/sitemap';

const SITEMAP_REVALIDATE_SECONDS = 3600;

// rendered per request (the build has no database); the query is cached for an hour
export const dynamic = 'force-dynamic';

const listCachedPuppies = unstable_cache(
  listPuppiesForSitemap,
  ['sitemap-puppies'],
  { revalidate: SITEMAP_REVALIDATE_SECONDS }
);

export default function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemapEntries(listCachedPuppies);
}
