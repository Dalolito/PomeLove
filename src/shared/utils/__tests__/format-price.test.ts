import { describe, expect, it } from 'vitest';

import { formatPrice } from '@/shared/utils/format-price';

const NBSP = '\u00a0';

describe('formatPrice', () => {
  it('formats COP in Spanish with dots and the currency code', () => {
    expect(formatPrice(8000000, 'COP', 'es')).toBe(
      `$${NBSP}8.000.000${NBSP}COP`
    );
  });

  it('formats USD in English with commas and the currency code', () => {
    expect(formatPrice(2500, 'USD', 'en')).toBe(`$2,500${NBSP}USD`);
  });

  it('formats each currency with the conventions of the page locale', () => {
    expect(formatPrice(8000000, 'COP', 'en')).toBe(`$8,000,000${NBSP}COP`);
    expect(formatPrice(2500, 'USD', 'es')).toBe(`$${NBSP}2.500${NBSP}USD`);
  });

  it('rounds to whole units', () => {
    expect(formatPrice(2500.6, 'USD', 'en')).toBe(`$2,501${NBSP}USD`);
  });
});
