import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { filterPuppiesAction } from '@/features/puppies/actions';
import { listPuppies } from '@/features/puppies/queries';
import type { PuppyCardData } from '@/features/puppies/types';

vi.mock('@/features/puppies/queries', () => ({ listPuppies: vi.fn() }));

const listPuppiesMock = vi.mocked(listPuppies);

const PUPPY: PuppyCardData = {
  id: '7',
  name: 'Luna',
  gender: 'female',
  ageYears: 0,
  ageMonths: 3,
  available: true,
  description_es: 'Cachorra juguetona',
  description_en: 'Playful puppy',
  category: { name: 'Pomerania', minPriceCOP: 5000000, minPriceUSD: 1200 },
  mainImageUrl: 'https://cdn.test/luna.jpg',
};

describe('filterPuppiesAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['an unknown gender', { gender: 'other' }],
    ['a non numeric categoryId', { categoryId: 'abc' }],
    ['a categoryId longer than 10 digits', { categoryId: '12345678901' }],
    ['a categoryId above the MySQL INT', { categoryId: '9999999999' }],
    ['a string availability', { available: 'true' }],
    ['a value that is not an object', null],
  ])('rejects %s without reading the database', async (_, filters) => {
    const result = await filterPuppiesAction(filters);

    expect(result).toEqual({ success: false, error: 'validation_failed' });
    expect(listPuppiesMock).not.toHaveBeenCalled();
  });

  it('accepts the largest MySQL INT as categoryId', async () => {
    listPuppiesMock.mockResolvedValue([]);

    const result = await filterPuppiesAction({ categoryId: '2147483647' });

    expect(result).toEqual({ success: true, puppies: [] });
  });

  it('returns only the card DTOs for valid filters', async () => {
    listPuppiesMock.mockResolvedValue([PUPPY]);

    const result = await filterPuppiesAction({
      categoryId: '3',
      gender: 'female',
      available: true,
    });

    expect(result).toEqual({ success: true, puppies: [PUPPY] });
    expect(listPuppiesMock).toHaveBeenCalledWith({
      categoryId: '3',
      gender: 'female',
      available: true,
    });
  });

  it('drops keys the catalog does not send', async () => {
    listPuppiesMock.mockResolvedValue([]);

    await filterPuppiesAction({ search: 'Lu' });

    expect(listPuppiesMock).toHaveBeenCalledWith({});
  });

  it('returns an error code when the read fails', async () => {
    listPuppiesMock.mockRejectedValue(new Error('connection lost'));

    const result = await filterPuppiesAction({});

    expect(result).toEqual({
      success: false,
      error: 'GET_FILTERED_PUPPIES_FAILED',
    });
  });
});
