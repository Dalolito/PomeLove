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
