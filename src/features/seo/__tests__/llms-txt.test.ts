import { describe, expect, it } from 'vitest';
import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';
import { buildLlmsTxt } from '@/features/seo/llms-txt';
import type { Dictionary } from '@/shared/i18n/dictionary';

// the faq feature owns the order; here any order of the 8 items is enough
function listFaqItems(dict: Dictionary) {
  return Object.values(dict.faq.items);
}

const llmsTxt = buildLlmsTxt([
  { locale: 'es', dict: es, faqItems: listFaqItems(es) },
  { locale: 'en', dict: en, faqItems: listFaqItems(en) },
]);

const PAGE_URLS = [
  'https://pomeloves.com/es',
  'https://pomeloves.com/es/catalog',
  'https://pomeloves.com/es/about',
  'https://pomeloves.com/es/faq',
  'https://pomeloves.com/en',
  'https://pomeloves.com/en/catalog',
  'https://pomeloves.com/en/about',
  'https://pomeloves.com/en/faq',
];

describe('buildLlmsTxt', () => {
  it('starts with the site name and the summary as a blockquote', () => {
    expect(
      llmsTxt.startsWith(`# POMELOVE KOREA\n\n> ${es.seo.llms.summary}\n`)
    ).toBe(true);
    expect(llmsTxt).toContain(en.seo.llms.summary);
  });

  it('includes the 8 questions and answers in both locales', () => {
    for (const dict of [es, en]) {
      const items = listFaqItems(dict);
      expect(items).toHaveLength(8);
      for (const item of items) {
        expect(llmsTxt).toContain(`### ${item.question}\n${item.answer}\n`);
      }
    }
  });

  it('links the key pages with absolute urls on the canonical domain', () => {
    const links = [...llmsTxt.matchAll(/\]\(([^)]+)\)/g)].map(
      match => match[1]
    );

    expect(links).toEqual(PAGE_URLS);
  });

  it('has no relative or insecure urls', () => {
    expect(llmsTxt).not.toContain('http://');
    expect(llmsTxt).not.toMatch(/\]\(\//);
  });

  it('lists the contact data already shown on the site', () => {
    expect(llmsTxt).toContain(
      'WhatsApp: https://wa.me/573004439574 (+57 300 443 9574)'
    );
    expect(llmsTxt).toContain(
      `${es.seo.llms.locationLabel}: Medellín, Colombia`
    );
  });

  // SOCIAL_FACEBOOK_URL is a personal profile, not a business account
  it('does not link the personal Facebook profile', () => {
    expect(llmsTxt).not.toContain('facebook.com');
  });
});
