import { beforeEach, describe, expect, it, vi } from 'vitest';

import { prisma } from '@/shared/db/client';
import { getPuppyDetail, listPuppies } from '@/features/puppies/queries';

vi.mock('@/shared/db/client', () => ({
  prisma: { puppy: { findMany: vi.fn(), findUnique: vi.fn() } },
}));

const findMany = vi.mocked(prisma.puppy.findMany);
const findUnique = vi.mocked(prisma.puppy.findUnique);

const CATEGORY = { name: 'Pomerania', minPriceCOP: 5000000, minPriceUSD: 1200 };

function buildRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 7,
    name: 'Luna',
    gender: 'female',
    ageYears: 0,
    ageMonths: 3,
    available: true,
    description_es: 'Cachorra juguetona',
    description_en: 'Playful puppy',
    category: CATEGORY,
    media: [],
    ...overrides,
  };
}

// the mocked client returns plain rows, not Prisma's typed payloads
function mockRows(rows: unknown[]) {
  findMany.mockResolvedValue(rows as never);
}

describe('listPuppies', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('maps each row to a card DTO with no extra fields', async () => {
    mockRows([
      buildRow({
        media: [
          { mediaUrl: 'https://cdn.test/luna.mp4', mediaType: 'video' },
          { mediaUrl: '  https://cdn.test/luna.jpg  ', mediaType: 'image' },
          { mediaUrl: 'https://cdn.test/second.jpg', mediaType: 'image' },
        ],
      }),
    ]);

    const puppies = await listPuppies();

    expect(puppies).toEqual([
      {
        id: '7',
        name: 'Luna',
        gender: 'female',
        ageYears: 0,
        ageMonths: 3,
        available: true,
        description_es: 'Cachorra juguetona',
        description_en: 'Playful puppy',
        category: CATEGORY,
        mainImageUrl: 'https://cdn.test/luna.jpg',
      },
    ]);
  });

  it('skips image urls the card cannot show', async () => {
    mockRows([
      buildRow({
        media: [
          { mediaUrl: '   ', mediaType: 'image' },
          { mediaUrl: 'https://cdn.test/null.jpg', mediaType: 'image' },
          { mediaUrl: 'https://cdn.test/good.jpg', mediaType: 'image' },
        ],
      }),
    ]);

    const [puppy] = await listPuppies();

    expect(puppy.mainImageUrl).toBe('https://cdn.test/good.jpg');
  });

  it('sets mainImageUrl to null when there is no image', async () => {
    mockRows([
      buildRow({ id: 1, media: [] }),
      buildRow({
        id: 2,
        media: [{ mediaUrl: 'https://cdn.test/a.mp4', mediaType: 'video' }],
      }),
    ]);

    const puppies = await listPuppies();

    expect(puppies.map(puppy => puppy.mainImageUrl)).toEqual([null, null]);
  });

  it('reads every puppy, newest first, when there are no filters', async () => {
    mockRows([]);

    await listPuppies();

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: {}, orderBy: { createdAt: 'desc' } })
    );
  });

  it('builds the where clause from the filters', async () => {
    mockRows([]);

    await listPuppies({
      categoryId: '3',
      gender: 'female',
      available: false,
      search: 'Lu',
    });

    expect(findMany.mock.calls[0][0]?.where).toEqual({
      categoryId: 3,
      gender: 'female',
      available: false,
      name: { contains: 'Lu' },
    });
  });

  it('ignores the "all" values', async () => {
    mockRows([]);

    await listPuppies({ gender: 'all', available: 'all' });

    expect(findMany.mock.calls[0][0]?.where).toEqual({});
  });

  it('lets a database error reach the caller', async () => {
    findMany.mockRejectedValue(new Error('connection lost'));

    await expect(listPuppies()).rejects.toThrow('connection lost');
  });
});

describe('getPuppyDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns null for a non numeric id without querying', async () => {
    expect(await getPuppyDetail('abc')).toBeNull();
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('returns null when the puppy does not exist', async () => {
    findUnique.mockResolvedValue(null);

    expect(await getPuppyDetail('99999')).toBeNull();
    expect(findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 99999 } })
    );
  });

  it('maps the row to a detail DTO with no extra fields', async () => {
    findUnique.mockResolvedValue(
      buildRow({
        fatherImage: 'https://cdn.test/father.jpg',
        motherImage: null,
        media: [
          { id: 11, mediaUrl: 'https://cdn.test/luna.jpg', mediaType: 'image' },
          { id: 12, mediaUrl: 'https://cdn.test/luna.mp4', mediaType: 'video' },
        ],
      }) as never
    );

    const puppy = await getPuppyDetail('7');

    expect(puppy).toEqual({
      id: '7',
      name: 'Luna',
      gender: 'female',
      ageYears: 0,
      ageMonths: 3,
      available: true,
      description_es: 'Cachorra juguetona',
      description_en: 'Playful puppy',
      category: CATEGORY,
      media: [
        { id: '11', url: 'https://cdn.test/luna.jpg', type: 'image' },
        { id: '12', url: 'https://cdn.test/luna.mp4', type: 'video' },
      ],
      fatherImage: 'https://cdn.test/father.jpg',
      motherImage: null,
    });
  });
});
