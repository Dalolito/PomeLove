import type { Metadata } from 'next';
import '@/app/globals.css';
import { FONT_VARIABLES_CLASS } from '@/app/fonts';
import NotFoundMessage from '@/shared/components/not-found-message';
import { DEFAULT_LOCALE } from '@/shared/i18n/locales';
import dict from '@/shared/i18n/messages/es.json';

// Next adds <meta name="robots" content="noindex"> to every 404 response
export const metadata: Metadata = {
  title: dict.notFound.title,
};

// unknown locales and routes have no locale layout, so this page renders its own <html>
export default function GlobalNotFound() {
  return (
    <html lang={DEFAULT_LOCALE} className={FONT_VARIABLES_CLASS}>
      <body className="font-sans antialiased">
        <main className="flex min-h-screen flex-col justify-center">
          <NotFoundMessage texts={dict.notFound} locale={DEFAULT_LOCALE} />
        </main>
      </body>
    </html>
  );
}
