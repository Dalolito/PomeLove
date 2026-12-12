import type { Metadata } from 'next';
import Link from 'next/link';
import '@/app/globals.css';
import dict from '@/shared/i18n/messages/es.json';
import { DEFAULT_LOCALE } from '@/shared/i18n/locales';

// Next adds <meta name="robots" content="noindex"> to every 404 response
export const metadata: Metadata = {
  title: dict.notFound.title,
};

// unknown locales and routes have no locale layout, so this page renders its own <html>
export default function GlobalNotFound() {
  return (
    <html lang={DEFAULT_LOCALE}>
      <body className="font-sans antialiased">
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 px-4 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            {dict.notFound.title}
          </h1>
          <p className="text-gray-600">{dict.notFound.description}</p>
          <Link
            href={`/${DEFAULT_LOCALE}`}
            className="rounded-lg bg-red-500 px-6 py-3 font-medium text-white hover:bg-red-600"
          >
            {dict.notFound.backHome}
          </Link>
        </main>
      </body>
    </html>
  );
}
