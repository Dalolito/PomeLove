import {
  SITE_ALTERNATE_NAME,
  SITE_NAME,
  SITE_URL,
  SOCIAL_FACEBOOK_URL,
} from '@/shared/config/site';

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo-2.png`,
    sameAs: [SOCIAL_FACEBOOK_URL],
  };
}

// Google reads the site name from the WebSite schema on the home page
export function buildWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: SITE_ALTERNATE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: ['es-CO', 'en-US'],
  };
}

type FaqPageEntry = {
  question: string;
  answer: string;
};

export function buildFaqPageSchema(items: FaqPageEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

type BreadcrumbEntry = {
  name: string;
  url: string;
};

export function buildBreadcrumbSchema(items: BreadcrumbEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// escapes "<" so a value can never close the script tag
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
