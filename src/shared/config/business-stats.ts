import type { Dictionary } from '@/shared/i18n/dictionary';

export type BusinessStatLabelKey =
  keyof Dictionary['about']['happyClients']['stats'];

export type BusinessStat = {
  value: number;
  labelKey: BusinessStatLabelKey;
};

// not confirmed by the owner yet (DESIGN.md §1): change them only here
export const BUSINESS_STATS: BusinessStat[] = [
  { value: 100, labelKey: 'puppies' },
  { value: 15, labelKey: 'countries' },
  { value: 10, labelKey: 'years' },
  { value: 5, labelKey: 'korean' },
];
