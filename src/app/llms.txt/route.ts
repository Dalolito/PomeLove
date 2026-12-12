import { listFaqItems } from '@/features/faq/faq-items';
import { buildLlmsTxt } from '@/features/seo/llms-txt';
import { getDictionary } from '@/shared/i18n/get-dictionary';
import { SUPPORTED_LOCALES } from '@/shared/i18n/locales';

// built from the dictionaries only, so it is generated once at build time
export const dynamic = 'force-static';

const LLMS_TXT_CACHE_CONTROL =
  'public, max-age=3600, stale-while-revalidate=86400';

export async function GET(): Promise<Response> {
  const contents = await Promise.all(
    SUPPORTED_LOCALES.map(async locale => {
      const dict = await getDictionary(locale);
      return { locale, dict, faqItems: listFaqItems(dict) };
    })
  );

  return new Response(buildLlmsTxt(contents), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': LLMS_TXT_CACHE_CONTROL,
    },
  });
}
