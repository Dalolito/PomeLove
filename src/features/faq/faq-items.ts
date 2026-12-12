import type { Dictionary } from '@/shared/i18n/dictionary';

// the order of the page, the FAQPage schema and llms.txt
export const FAQ_ITEM_KEYS = [
  'shipping',
  'vaccines',
  'pedigree',
  'healthGuarantee',
  'reservation',
  'deliveryAge',
  'koreanPomeranian',
  'lifestyle',
] as const satisfies readonly (keyof Dictionary['faq']['items'])[];

export type FaqItem = {
  question: string;
  answer: string;
};

export function listFaqItems(dict: Dictionary): FaqItem[] {
  return FAQ_ITEM_KEYS.map(key => dict.faq.items[key]);
}
