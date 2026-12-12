import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import {
  countCategoryPuppies,
  getCategoryFormValues,
  listAdminCategories,
  listCategories,
} from '@/features/categories/queries';

vi.mock('@/shared/db/client', () => ({
  prisma: { category: { findMany: vi.fn(), findUnique: vi.fn() } },
}));

vi.mock('@/shared/auth/session', async importOriginal => ({
  ...(await importOriginal<typeof import('@/shared/auth/session')>()),
  requireAdmin: vi.fn(),
}));

const findMany = vi.mocked(prisma.category.findMany);
const findUnique = vi.mocked(prisma.category.findUnique);
const requireAdminMock = vi.mocked(requireAdmin);

const SELECT = { id: true, name: true, minPriceCOP: true, minPriceUSD: true };
const CATEGORY = {
  id: 3,
  name: 'Pomerania',
  minPriceCOP: 5000000,
  minPriceUSD: 1200,
};

beforeEach(() => {
  vi.clearAllMocks();
  requireAdminMock.mockResolvedValue(undefined);
});

describe('listCategories', () => {
  it('reads every category by name without asking for a session', async () => {
    findMany.mockResolvedValue([CATEGORY] as never);

    const categories = await listCategories();

    expect(categories).toEqual([CATEGORY]);
    expect(findMany).toHaveBeenCalledWith({
      select: SELECT,
      orderBy: { name: 'asc' },
    });
    expect(requireAdminMock).not.toHaveBeenCalled();
  });
});

describe('listAdminCategories', () => {
  it('throws without a session and does not query', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    await expect(listAdminCategories({})).rejects.toBeInstanceOf(
      UnauthorizedError
    );
    expect(findMany).not.toHaveBeenCalled();
  });

  it('orders by name when there are no filters', async () => {
    findMany.mockResolvedValue([CATEGORY] as never);

    expect(await listAdminCategories({})).toEqual([CATEGORY]);
    expect(findMany).toHaveBeenCalledWith({
      where: {},
      select: SELECT,
      orderBy: { name: 'asc' },
    });
  });

  it('filters by name and sorts by the chosen column', async () => {
    findMany.mockResolvedValue([]);

    await listAdminCategories({
      search: 'Pom',
      sortBy: 'minPriceUSD',
      sortOrder: 'desc',
    });

    expect(findMany).toHaveBeenCalledWith({
      where: { name: { contains: 'Pom' } },
      select: SELECT,
      orderBy: { minPriceUSD: 'desc' },
    });
  });

  it('sorts ascending when only the column is chosen', async () => {
    findMany.mockResolvedValue([]);

    await listAdminCategories({ sortBy: 'minPriceCOP' });

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { minPriceCOP: 'asc' } })
    );
  });
});

describe('getCategoryFormValues', () => {
  it('throws without a session and does not query', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    await expect(getCategoryFormValues('3')).rejects.toBeInstanceOf(
      UnauthorizedError
    );
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('returns null for a non numeric id without querying', async () => {
    expect(await getCategoryFormValues('abc')).toBeNull();
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('returns the category fields only', async () => {
    findUnique.mockResolvedValue(CATEGORY as never);

    expect(await getCategoryFormValues('3')).toEqual(CATEGORY);
    expect(findUnique).toHaveBeenCalledWith({
      where: { id: 3 },
      select: SELECT,
    });
  });

  it('returns null when the category does not exist', async () => {
    findUnique.mockResolvedValue(null);

    expect(await getCategoryFormValues('3')).toBeNull();
  });
});

describe('countCategoryPuppies', () => {
  it('throws without a session and does not query', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    await expect(countCategoryPuppies(3)).rejects.toBeInstanceOf(
      UnauthorizedError
    );
    expect(findUnique).not.toHaveBeenCalled();
  });

  it('returns the number of puppies, zero included', async () => {
    findUnique.mockResolvedValue({ _count: { puppies: 0 } } as never);

    expect(await countCategoryPuppies(3)).toBe(0);
    expect(findUnique).toHaveBeenCalledWith({
      where: { id: 3 },
      select: { _count: { select: { puppies: true } } },
    });
  });

  it('returns null when the category does not exist', async () => {
    findUnique.mockResolvedValue(null);

    expect(await countCategoryPuppies(3)).toBeNull();
  });
});
