import { Inter } from 'next/font/google';
import './globals.css';
import type { Metadata } from 'next';
import { generateMetadata as generatePageMetadata } from '@/lib/utils/metadataUtils';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

async function getDefaultDictionary() {
  try {
    const dict = await import('@/dictionaries/es.json');
    return dict.default;
  } catch {
    const dict = await import('@/dictionaries/en.json');
    return dict.default;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDefaultDictionary();

  return {
    ...generatePageMetadata({
      dict,
      page: 'home',
      locale: 'es',
    }),
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/logo.png', sizes: '16x16', type: 'image/png' },
        { url: '/logo.png', sizes: '32x32', type: 'image/png' },
        { url: '/logo.png', sizes: '48x48', type: 'image/png' },
        { url: '/logo.png', sizes: '64x64', type: 'image/png' },
        { url: '/logo.png', sizes: '96x96', type: 'image/png' },
        { url: '/logo.png', sizes: '128x128', type: 'image/png' },
        { url: '/logo.png', sizes: '256x256', type: 'image/png' },
      ],
      shortcut: '/favicon.ico',
      apple: [{ url: '/logo.png', sizes: '180x180', type: 'image/png' }],
      other: [
        {
          rel: 'icon',
          url: '/favicon.ico',
        },
      ],
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'POMELOVE KOREA',
    alternateName: 'POMELOVE',
    url: 'https://pomeloves.com',
    inLanguage: ['es-CO', 'en-US'],
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'POMELOVE KOREA',
    url: 'https://pomeloves.com',
    logo: 'https://pomeloves.com/logo-2.png',
    sameAs: ['https://www.facebook.com/catalina.londonoagudelo'],
  };

  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="icon" href="/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png" />

        <meta name="theme-color" content="#ffffff" />
        <meta name="msapplication-TileImage" content="/logo.png" />
        <meta name="msapplication-TileColor" content="#ffffff" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
      </head>
      <body
        className={`${inter.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
