import { describe, expect, it } from 'vitest';

import type { PuppySummary } from '@/features/puppies/types';
import {
  buildCatalogHref,
  filterPuppies,
  formatCategoryMinPrice,
} from '@/features/puppies/utils';

const NBSP = '\u00a0';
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

function buildPuppy(
  id: string,
  overrides: Partial<PuppySummary> = {}
): PuppySummary {
  return {
    id,
    name: `Puppy ${id}`,
    gender: 'female',
    ageYears: 0,
    ageMonths: 3,
    available: true,
    description_es: '',
    description_en: '',
    category: { id: 1, name: 'Mini', ...CATEGORY },
    ...overrides,
  };
}

describe('filterPuppies', () => {
  const PUPPIES = [
    buildPuppy('1'),
    buildPuppy('2', { gender: 'male', available: false }),
    buildPuppy('3', {
      gender: 'male',
      category: { id: 2, name: 'Toy', ...CATEGORY },
    }),
  ];

  function filterIds(filters: Parameters<typeof filterPuppies>[1]) {
    return filterPuppies(PUPPIES, filters).map(puppy => puppy.id);
  }

  it('keeps every puppy, in order, without filters', () => {
    expect(filterIds({})).toEqual(['1', '2', '3']);
  });

  it('filters by category id', () => {
    expect(filterIds({ categoryId: 2 })).toEqual(['3']);
  });

  it('filters by gender', () => {
    expect(filterIds({ gender: 'male' })).toEqual(['2', '3']);
  });

  it('filters by availability', () => {
    expect(filterIds({ availability: 'available' })).toEqual(['1', '3']);
    expect(filterIds({ availability: 'adopted' })).toEqual(['2']);
  });

  it('combines the filters', () => {
    expect(filterIds({ gender: 'male', availability: 'available' })).toEqual([
      '3',
    ]);
    expect(filterIds({ categoryId: 1, availability: 'adopted' })).toEqual([
      '2',
    ]);
  });
});

describe('buildCatalogHref', () => {
  it('links to the catalog without a query when there are no filters', () => {
    expect(buildCatalogHref('es', {})).toBe('/es/catalog');
  });

  it('writes each filter with the names the url schema reads', () => {
    expect(
      buildCatalogHref('en', {
        categoryId: 4,
        gender: 'female',
        availability: 'adopted',
      })
    ).toBe('/en/catalog?category=4&gender=female&availability=adopted');
  });
});
