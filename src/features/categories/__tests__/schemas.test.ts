import { describe, expect, it } from 'vitest';
import {
  categoryIdSchema,
  categorySchema,
} from '@/features/categories/schemas';

const validCategory = {
  name: 'Pomerania',
  minPriceCOP: 3_500_000,
  minPriceUSD: 900,
};

describe('categorySchema', () => {
  it('accepts a valid category', () => {
    expect(categorySchema.safeParse(validCategory).success).toBe(true);
  });

  it('rejects a negative price', () => {
    expect(
      categorySchema.safeParse({ ...validCategory, minPriceCOP: -1 }).success
    ).toBe(false);
  });

  it('rejects prices that are not finite numbers', () => {
    expect(
      categorySchema.safeParse({ ...validCategory, minPriceUSD: Infinity })
        .success
    ).toBe(false);
    expect(
      categorySchema.safeParse({ ...validCategory, minPriceUSD: '900' }).success
    ).toBe(false);
  });

  it('rejects an empty name', () => {
    expect(
      categorySchema.safeParse({ ...validCategory, name: '' }).success
    ).toBe(false);
  });
});

describe('categoryIdSchema', () => {
  it('accepts positive integers only', () => {
    expect(categoryIdSchema.safeParse(3).success).toBe(true);
    expect(categoryIdSchema.safeParse(0).success).toBe(false);
    expect(categoryIdSchema.safeParse('3').success).toBe(false);
  });
});
