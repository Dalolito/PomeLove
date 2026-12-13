import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import '@/app/globals.css';
import { getGoogleVerificationCode } from '@/shared/config/env';
import { SITE_NAME, SITE_URL, THEME_COLOR } from '@/shared/config/site';
import { isLocale } from '@/shared/i18n/locales';

// self-hosted latin subsets of the variable fonts (fontsource), licenses in app/fonts
const displayFont = localFont({
  src: '../fonts/bricolage-grotesque-variable.woff2',
  weight: '200 800',
  display: 'swap',
  variable: '--font-bricolage',
});

const bodyFont = localFont({
  src: '../fonts/dm-sans-variable.woff2',
  weight: '100 1000',
  display: 'swap',
  variable: '--font-dm-sans',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.json',
  verification: {
    google: getGoogleVerificationCode(),
  },
  other: {
    'msapplication-TileImage': '/icon-192.png',
    'msapplication-TileColor': THEME_COLOR,
  },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  return (
    <html
      lang={locale}
      className={`${displayFont.variable} ${bodyFont.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
