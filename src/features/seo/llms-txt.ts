import { buildPageUrl } from '@/features/seo/metadata';
import { SITE_NAME, SOCIAL_FACEBOOK_URL } from '@/shared/config/site';
import { WHATSAPP_CHAT_URL } from '@/shared/contact/whatsapp';
import type { Dictionary } from '@/shared/i18n/dictionary';
import type { Locale } from '@/shared/i18n/locales';

type LlmsTxtFaqItem = {
  question: string;
  answer: string;
};

export type LlmsTxtLocaleContent = {
  locale: Locale;
  dict: Dictionary;
  faqItems: LlmsTxtFaqItem[];
};

const KEY_PAGES = [
  { navigationKey: 'home', path: '' },
  { navigationKey: 'catalog', path: '/catalog' },
  { navigationKey: 'about', path: '/about' },
  { navigationKey: 'faq', path: '/faq' },
] as const satisfies readonly {
  navigationKey: keyof Dictionary['navigation'];
  path: string;
}[];

// https://llmstxt.org: a title, a short summary and sections of links, in markdown
export function buildLlmsTxt(contents: LlmsTxtLocaleContent[]): string {
  const [primary, ...others] = contents;
  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${primary.dict.seo.llms.summary}`,
    ...others.flatMap(content => ['', content.dict.seo.llms.summary]),
    ...contents.flatMap(buildLocaleSections),
  ];
  return `${lines.join('\n')}\n`;
}

function buildLocaleSections({
  locale,
  dict,
  faqItems,
}: LlmsTxtLocaleContent): string[] {
  const labels = dict.seo.llms;
  return [
    '',
    `## ${labels.pagesTitle}`,
    ...KEY_PAGES.map(
      page =>
        `- [${dict.navigation[page.navigationKey]}](${buildPageUrl(locale, page.path)})`
    ),
    '',
    `## ${labels.contactTitle}`,
    `- WhatsApp: ${WHATSAPP_CHAT_URL} (${dict.footer.phone})`,
    `- Facebook: ${SOCIAL_FACEBOOK_URL}`,
    `- ${labels.locationLabel}: ${dict.footer.location}`,
    '',
    `## ${labels.faqTitle}`,
    ...faqItems.flatMap(item => ['', `### ${item.question}`, item.answer]),
  ];
}
