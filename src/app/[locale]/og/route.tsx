import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import en from '@/shared/i18n/messages/en.json';
import es from '@/shared/i18n/messages/es.json';
import { DEFAULT_OG_IMAGE_SIZE } from '@/features/seo/metadata';
import { SITE_NAME } from '@/shared/config/site';
import { isLocale } from '@/shared/i18n/locales';

const TAGLINES = {
  es: es.header.subtitle,
  en: en.header.subtitle,
};

// a fixed URL that page metadata can reference; file-based og images only reach their own segment
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response(null, { status: 404 });

  const tagline = TAGLINES[locale];
  const logo = await readFile(join(process.cwd(), 'public', 'logo-2.png'));
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
          background: 'linear-gradient(135deg, #fff7ed 0%, #fee2e2 100%)',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only renders plain img */}
        <img src={logoSrc} width={260} height={260} alt="" />
        <div style={{ fontSize: 72, fontWeight: 700, color: '#1e293b' }}>
          {SITE_NAME}
        </div>
        <div style={{ fontSize: 40, color: '#ef4444' }}>{tagline}</div>
      </div>
    ),
    DEFAULT_OG_IMAGE_SIZE
  );
}
