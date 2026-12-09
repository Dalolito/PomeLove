import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from '@/shared/config/site';
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
} from '@/shared/i18n/locales';

// a plain string gets the "| SITE_NAME" template; absolute is used as is
type PageTitle = string | { absolute: string };

type PageImage = {
  url: string;
  alt: string;
  width?: number;
  height?: number;
};

type PageMetadataInput = {
  locale: Locale;
  path: string;
  title: PageTitle;
  description: string;
  keywords?: string;
  image?: PageImage;
};

export const NO_INDEX = { index: false, follow: false };

export const DEFAULT_OG_IMAGE_SIZE = { width: 1200, height: 630 };

const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  es: 'es_CO',
  en: 'en_US',
};

export function buildPageUrl(locale: Locale, path: string): string {
  return `${SITE_URL}/${locale}${path}`;
}

export function buildLanguageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = Object.fromEntries(
    SUPPORTED_LOCALES.map(locale => [locale, buildPageUrl(locale, path)])
  );
  languages['x-default'] = buildPageUrl(DEFAULT_LOCALE, path);
  return languages;
}

function buildDefaultImage(locale: Locale): PageImage {
  return {
    url: buildPageUrl(locale, '/og'),
    alt: SITE_NAME,
    ...DEFAULT_OG_IMAGE_SIZE,
  };
}

function renderTitle(title: PageTitle): string {
  return typeof title === 'string' ? `${title} | ${SITE_NAME}` : title.absolute;
}

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  keywords,
  image,
}: PageMetadataInput): Metadata {
  const url = buildPageUrl(locale, path);
  const fullTitle = renderTitle(title);
  const ogImage = image ?? buildDefaultImage(locale);

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: url,
      languages: buildLanguageAlternates(path),
    },
    openGraph: {
      type: 'website',
      url,
      siteName: SITE_NAME,
      locale: OPEN_GRAPH_LOCALES[locale],
      title: fullTitle,
      description,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImage.url],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}
