import { describe, expect, it } from 'vitest';
import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';
import { buildPageUrl } from '@/features/seo/metadata';
import {
  buildBreadcrumbSchema,
  buildFaqPageSchema,
  serializeJsonLd,
} from '@/features/seo/structured-data';

const QUOTED_ANSWER =
  'La línea coreana se caracteriza por rasgos más marcados tipo "osito".';

describe('buildFaqPageSchema', () => {
  it('builds a FAQPage with one Question and Answer per item, in order', () => {
    const schema = buildFaqPageSchema([
      { question: '¿Hacen envíos?', answer: 'Sí.' },
      { question: '¿Pomerania coreano?', answer: QUOTED_ANSWER },
    ]);

    expect(schema).toEqual({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: '¿Hacen envíos?',
          acceptedAnswer: { '@type': 'Answer', text: 'Sí.' },
        },
        {
          '@type': 'Question',
          name: '¿Pomerania coreano?',
          acceptedAnswer: { '@type': 'Answer', text: QUOTED_ANSWER },
        },
      ],
    });
  });
});

describe('buildBreadcrumbSchema', () => {
  it.each([
    ['es', es.navigation.home, es.navigation.catalog],
    ['en', en.navigation.home, en.navigation.catalog],
  ] as const)(
    'builds the %s trail with absolute urls of that locale',
    (locale, home, catalog) => {
      const schema = buildBreadcrumbSchema([
        { name: home, url: buildPageUrl(locale, '') },
        { name: catalog, url: buildPageUrl(locale, '/catalog') },
        { name: 'Luna', url: buildPageUrl(locale, '/puppy/7') },
      ]);

      expect(schema).toEqual({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: home,
            item: `https://pomeloves.com/${locale}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: catalog,
            item: `https://pomeloves.com/${locale}/catalog`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'Luna',
            item: `https://pomeloves.com/${locale}/puppy/7`,
          },
        ],
      });
    }
  );
});

describe('serializeJsonLd', () => {
  it('keeps quotes intact after parsing', () => {
    const schema = buildFaqPageSchema([
      { question: 'Q', answer: QUOTED_ANSWER },
    ]);
    const json = serializeJsonLd(schema);

    expect(json).toContain('\\"osito\\"');
    expect(JSON.parse(json)).toEqual(schema);
  });

  it('can never close the script tag', () => {
    const schema = buildFaqPageSchema([
      { question: '</script><script>alert(1)</script>', answer: 'a < b' },
    ]);
    const json = serializeJsonLd(schema);

    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual(schema);
  });
});
