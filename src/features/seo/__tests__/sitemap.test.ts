import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildSitemapEntries, type SitemapPuppy } from '@/features/seo/sitemap';

const PUPPIES: SitemapPuppy[] = [
  { id: 7, updatedAt: '2026-11-01T10:00:00.000Z' },
  { id: 12, updatedAt: '2026-12-01T08:30:00.000Z' },
];

const STATIC_URLS = [
  'https://pomeloves.com/es',
  'https://pomeloves.com/en',
  'https://pomeloves.com/es/catalog',
  'https://pomeloves.com/en/catalog',
  'https://pomeloves.com/es/about',
  'https://pomeloves.com/en/about',
  'https://pomeloves.com/es/faq',
  'https://pomeloves.com/en/faq',
];

describe('buildSitemapEntries', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists each puppy in both locales with its updatedAt and alternates', async () => {
    const entries = await buildSitemapEntries(async () => PUPPIES);

    const puppyEntries = entries.filter(entry => entry.url.includes('/puppy/'));
    expect(puppyEntries).toHaveLength(4);
    expect(puppyEntries).toContainEqual({
      url: 'https://pomeloves.com/en/puppy/12',
      lastModified: '2026-12-01T08:30:00.000Z',
      alternates: {
        languages: {
          es: 'https://pomeloves.com/es/puppy/12',
          en: 'https://pomeloves.com/en/puppy/12',
          'x-default': 'https://pomeloves.com/es/puppy/12',
        },
      },
    });
    expect(
      puppyEntries.find(entry => entry.url.endsWith('/es/puppy/7'))
        ?.lastModified
    ).toBe('2026-11-01T10:00:00.000Z');
  });

  it('lists the static pages in both locales with alternates and no lastModified', async () => {
    const entries = await buildSitemapEntries(async () => PUPPIES);

    const staticEntries = entries.filter(
      entry => !entry.url.includes('/puppy/')
    );
    expect(staticEntries.map(entry => entry.url)).toEqual(STATIC_URLS);
    for (const entry of staticEntries) {
      expect(entry.lastModified).toBeUndefined();
      expect(Object.keys(entry.alternates?.languages ?? {})).toEqual([
        'es',
        'en',
        'x-default',
      ]);
    }
  });

  it('returns only the static pages when the puppies cannot be read', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const entries = await buildSitemapEntries(async () => {
      throw new Error('database down');
    });

    expect(entries.map(entry => entry.url)).toEqual(STATIC_URLS);
    expect(console.error).toHaveBeenCalledOnce();
  });

  it('uses the canonical domain for every url', async () => {
    const entries = await buildSitemapEntries(async () => PUPPIES);

    for (const entry of entries) {
      expect(entry.url.startsWith('https://pomeloves.com/')).toBe(true);
    }
  });
});
