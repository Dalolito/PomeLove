import { describe, expect, it } from 'vitest';

import { formatCategoryMinPrice } from '@/features/puppies/utils';

const NBSP = ' ';
const CATEGORY = { minPriceCOP: 8000000, minPriceUSD: 2000 };

describe('formatCategoryMinPrice', () => {
  it('shows the COP price on the Spanish site', () => {
    expect(formatCategoryMinPrice(CATEGORY, 'es')).toBe(
      `$${NBSP}8.000.000${NBSP}COP`
    );
  });

  it('shows the USD price on the English site', () => {
    expect(formatCategoryMinPrice(CATEGORY, 'en')).toBe(`$2,000${NBSP}USD`);
  });
});
