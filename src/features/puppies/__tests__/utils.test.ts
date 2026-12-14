import { describe, expect, it } from 'vitest';
import es from '@/shared/i18n/messages/es.json';

import {
  DESCRIPTION_PREVIEW_MAX_CHARS,
  DESCRIPTION_PREVIEW_MAX_LINES,
} from '@/features/puppies/constants';
import type { PuppySummary } from '@/features/puppies/types';
import {
  buildCatalogHref,
  buildPuppyWhatsAppUrl,
  filterPuppies,
  formatCategoryMinPrice,
  isLongDescription,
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

describe('buildPuppyWhatsAppUrl', () => {
  function readMessage(url: string): string {
    const parsed = new URL(url);
    expect(parsed.origin + parsed.pathname).toBe('https://wa.me/573004439574');
    return parsed.searchParams.get('text') ?? '';
  }

  it('asks about the puppy while it is available', () => {
    const puppy = buildPuppy('7', { name: 'Luna', gender: 'female' });

    expect(readMessage(buildPuppyWhatsAppUrl(puppy, es))).toBe(
      '¡Hola! Estoy interesado en Luna (Mini - Hembra), ¿me podrías dar más información?'
    );
  });

  it('asks about similar puppies when it has a family', () => {
    const puppy = buildPuppy('7', {
      name: 'Max',
      gender: 'male',
      available: false,
    });

    expect(readMessage(buildPuppyWhatsAppUrl(puppy, es))).toBe(
      '¡Hola! Me gustaría preguntar por peludos similares a Max (Mini - Macho), ¿tienen otros disponibles?'
    );
  });
});

describe('isLongDescription', () => {
  it('keeps a short description open', () => {
    expect(isLongDescription('Juguetón y cariñoso.')).toBe(false);
  });

  it('folds a description past the character limit', () => {
    expect(isLongDescription('a'.repeat(DESCRIPTION_PREVIEW_MAX_CHARS))).toBe(
      false
    );
    expect(
      isLongDescription('a'.repeat(DESCRIPTION_PREVIEW_MAX_CHARS + 1))
    ).toBe(true);
  });

  it('folds a short description with more lines than the preview', () => {
    const lines = Array(DESCRIPTION_PREVIEW_MAX_LINES + 1).fill('a');
    expect(isLongDescription(lines.join('\n'))).toBe(true);
    expect(isLongDescription(lines.slice(1).join('\n'))).toBe(false);
  });
});
