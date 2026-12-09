import 'server-only';
import type { SitemapPuppy } from '@/features/seo/sitemap';
import { prisma } from '@/lib/databaseConnection';

export async function listPuppiesForSitemap(): Promise<SitemapPuppy[]> {
  const puppies = await prisma.puppy.findMany({
    select: { id: true, updatedAt: true },
  });
  // ISO strings because unstable_cache serializes results as JSON
  return puppies.map(puppy => ({
    id: puppy.id,
    updatedAt: puppy.updatedAt.toISOString(),
  }));
}
