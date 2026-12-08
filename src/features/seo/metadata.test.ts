import { describe, expect, it } from 'vitest';

import { buildPageMetadata } from '@/features/seo/metadata';
import type { Locale } from '@/shared/i18n/locales';

const PAGES = [
  { name: 'home', path: '' },
  { name: 'catalog', path: '/catalog' },
  { name: 'puppy', path: '/puppy/42' },
];
const LOCALES: Locale[] = ['es', 'en'];

function buildFor(locale: Locale, path: string) {
  return buildPageMetadata({
    locale,
    path,
    title: 'Title',
    description: 'Description',
  });
}

describe('buildPageMetadata', () => {
  describe.each(PAGES)('$name page', ({ path }) => {
    it.each(LOCALES)('uses its own canonical in %s', locale => {
      const metadata = buildFor(locale, path);

      expect(metadata.alternates?.canonical).toBe(
        `https://pomeloves.com/${locale}${path}`
      );
      expect(metadata.openGraph?.url).toBe(
        `https://pomeloves.com/${locale}${path}`
      );
    });

    it.each(LOCALES)('points hreflang to the same page from %s', locale => {
      const metadata = buildFor(locale, path);

      expect(metadata.alternates?.languages).toEqual({
        es: `https://pomeloves.com/es${path}`,
        en: `https://pomeloves.com/en${path}`,
        'x-default': `https://pomeloves.com/es${path}`,
      });
    });
  });

  it('sets the Open Graph locale, site name and templated title', () => {
    const metadata = buildFor('en', '/catalog');

    expect(metadata.openGraph).toMatchObject({
      locale: 'en_US',
      siteName: 'POMELOVE KOREA',
      title: 'Title | POMELOVE KOREA',
    });
  });

  it('keeps an absolute title as is', () => {
    const metadata = buildPageMetadata({
      locale: 'es',
      path: '',
      title: { absolute: 'POMELOVE KOREA - Home' },
      description: 'Description',
    });

    expect(metadata.title).toEqual({ absolute: 'POMELOVE KOREA - Home' });
    expect(metadata.openGraph?.title).toBe('POMELOVE KOREA - Home');
  });

  it.each(LOCALES)('uses the default image of %s without a photo', locale => {
    const metadata = buildFor(locale, '/catalog');

    expect(metadata.openGraph?.images).toEqual([
      {
        url: `https://pomeloves.com/${locale}/og`,
        alt: 'POMELOVE KOREA',
        width: 1200,
        height: 630,
      },
    ]);
    expect(metadata.twitter?.images).toEqual([
      `https://pomeloves.com/${locale}/og`,
    ]);
  });

  it('uses the given image for Open Graph and Twitter', () => {
    const photo = {
      url: 'https://res.cloudinary.com/demo/image/upload/luna.jpg',
      alt: 'Luna - Pomerania Mini',
    };

    const metadata = buildPageMetadata({
      locale: 'es',
      path: '/puppy/42',
      title: 'Luna',
      description: 'Description',
      image: photo,
    });

    expect(metadata.openGraph?.images).toEqual([photo]);
    expect(metadata.twitter?.images).toEqual([photo.url]);
  });
});
