import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import { deleteMediaByUrls } from '@/shared/media/cloudinary';
import {
  countCategoryPuppiesAction,
  createCategoryAction,
  deleteCategoryAction,
  filterAdminCategoriesAction,
  updateCategoryAction,
} from '@/features/categories/actions';
import {
  countCategoryPuppies,
  listAdminCategories,
} from '@/features/categories/queries';

vi.mock('@/features/categories/queries', () => ({
  listAdminCategories: vi.fn(),
  countCategoryPuppies: vi.fn(),
}));

vi.mock('@/shared/auth/session', async importOriginal => ({
  ...(await importOriginal<typeof import('@/shared/auth/session')>()),
  requireAdmin: vi.fn(),
}));

vi.mock('@/shared/media/cloudinary', () => ({ deleteMediaByUrls: vi.fn() }));

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

// the transaction runs its callback with the same mocked client
vi.mock('@/shared/db/client', () => {
  const client = {
    category: { create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    puppy: { findMany: vi.fn() },
    $transaction: vi.fn(),
  };
  client.$transaction.mockImplementation(
    (callback: (tx: typeof client) => unknown) => callback(client)
  );
  return { prisma: client };
});

const requireAdminMock = vi.mocked(requireAdmin);
const revalidatePathMock = vi.mocked(revalidatePath);
const revalidateTagMock = vi.mocked(revalidateTag);
const deleteMediaByUrlsMock = vi.mocked(deleteMediaByUrls);
const listAdminCategoriesMock = vi.mocked(listAdminCategories);
const countCategoryPuppiesMock = vi.mocked(countCategoryPuppies);
const createCategory = vi.mocked(prisma.category.create);
const updateCategory = vi.mocked(prisma.category.update);
const deleteCategory = vi.mocked(prisma.category.delete);
const findPuppies = vi.mocked(prisma.puppy.findMany);

const CLOUD = 'https://res.cloudinary.com/demo/image/upload/v1';
const CATEGORY = {
  id: 3,
  name: 'Pomerania',
  minPriceCOP: 5000000,
  minPriceUSD: 1200,
};
const INPUT = { name: 'Pomerania', minPriceCOP: 5000000, minPriceUSD: 1200 };

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  requireAdminMock.mockResolvedValue(undefined);
  // clearAllMocks keeps implementations, so reset the ones tests change
  createCategory.mockReset();
  updateCategory.mockReset();
  deleteCategory.mockReset();
  findPuppies.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

function expectNoWrites() {
  expect(createCategory).not.toHaveBeenCalled();
  expect(updateCategory).not.toHaveBeenCalled();
  expect(deleteCategory).not.toHaveBeenCalled();
  expect(findPuppies).not.toHaveBeenCalled();
  expect(deleteMediaByUrlsMock).not.toHaveBeenCalled();
  expect(revalidatePathMock).not.toHaveBeenCalled();
  expect(revalidateTagMock).not.toHaveBeenCalled();
}

describe('filterAdminCategoriesAction', () => {
  it('rejects a request without a session before reading', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await filterAdminCategoriesAction({ search: 'Pom' });

    expect(result).toEqual({ ok: false, code: 'unauthorized' });
    expect(listAdminCategoriesMock).not.toHaveBeenCalled();
  });

  it.each([
    ['an unknown sort column', { sortBy: 'createdAt' }],
    ['an unknown sort order', { sortOrder: 'up' }],
    ['a search longer than a name', { search: 'x'.repeat(256) }],
    ['a value that is not an object', null],
  ])('rejects %s without reading', async (_, filters) => {
    const result = await filterAdminCategoriesAction(filters);

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
    expect(listAdminCategoriesMock).not.toHaveBeenCalled();
  });

  it('returns the categories for valid filters', async () => {
    listAdminCategoriesMock.mockResolvedValue([CATEGORY]);

    const result = await filterAdminCategoriesAction({
      search: 'Pom',
      sortBy: 'minPriceCOP',
      sortOrder: 'desc',
      extra: 'dropped',
    });

    expect(result).toEqual({ ok: true, data: [CATEGORY] });
    expect(listAdminCategoriesMock).toHaveBeenCalledWith({
      search: 'Pom',
      sortBy: 'minPriceCOP',
      sortOrder: 'desc',
    });
  });

  it('returns an error code when the read fails', async () => {
    listAdminCategoriesMock.mockRejectedValue(new Error('connection lost'));

    const result = await filterAdminCategoriesAction({});

    expect(result).toEqual({
      ok: false,
      code: 'filter_categories_failed',
    });
  });
});

describe('countCategoryPuppiesAction', () => {
  it('rejects a request without a session before reading', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await countCategoryPuppiesAction(3);

    expect(result).toEqual({ ok: false, code: 'unauthorized' });
    expect(countCategoryPuppiesMock).not.toHaveBeenCalled();
  });

  it.each([
    ['-1', -1],
    ['1.5', 1.5],
    ['a string', '3'],
  ])('rejects %s as id without reading', async (_, id) => {
    const result = await countCategoryPuppiesAction(id);

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
    expect(countCategoryPuppiesMock).not.toHaveBeenCalled();
  });

  it('returns only the number of puppies', async () => {
    countCategoryPuppiesMock.mockResolvedValue(4);

    const result = await countCategoryPuppiesAction(3);

    expect(result).toEqual({ ok: true, data: 4 });
    expect(countCategoryPuppiesMock).toHaveBeenCalledWith(3);
  });

  it('returns an error code when the category does not exist', async () => {
    countCategoryPuppiesMock.mockResolvedValue(null);

    const result = await countCategoryPuppiesAction(3);

    expect(result).toEqual({
      ok: false,
      code: 'count_category_puppies_failed',
    });
  });
});

describe('createCategoryAction', () => {
  it('rejects a request without a session before writing', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await createCategoryAction(INPUT);

    expect(result).toEqual({ ok: false, code: 'unauthorized' });
    expectNoWrites();
  });

  it.each([
    ['an empty name', { ...INPUT, name: '' }],
    ['a negative price', { ...INPUT, minPriceCOP: -1 }],
    ['a NaN price', { ...INPUT, minPriceUSD: Number.NaN }],
  ])('rejects %s without writing', async (_, input) => {
    const result = await createCategoryAction(input);

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
    expectNoWrites();
  });

  it('saves exactly the validated fields', async () => {
    createCategory.mockResolvedValue({ id: 9 } as never);

    const result = await createCategoryAction({
      ...INPUT,
      extra: 'dropped',
    } as typeof INPUT);

    expect(result).toEqual({ ok: true, data: { id: 9 } });
    expect(createCategory).toHaveBeenCalledWith({
      data: INPUT,
      select: { id: true },
    });
    expect(revalidatePathMock).toHaveBeenCalledWith(
      '/[locale]/admin/categories',
      'page'
    );
    expect(revalidateTagMock.mock.calls).toEqual([['categories']]);
  });

  it('returns an error code when the write fails', async () => {
    createCategory.mockRejectedValue(new Error('connection lost'));

    const result = await createCategoryAction(INPUT);

    expect(result).toEqual({ ok: false, code: 'create_category_failed' });
    expect(revalidatePathMock).not.toHaveBeenCalled();
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });
});

describe('updateCategoryAction', () => {
  it('rejects a request without a session before writing', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await updateCategoryAction(3, INPUT);

    expect(result).toEqual({ ok: false, code: 'unauthorized' });
    expectNoWrites();
  });

  it.each([
    ['a negative id', -1, INPUT],
    ['a decimal id', 1.5, INPUT],
    ['an empty name', 3, { name: '' }],
  ])('rejects %s without writing', async (_, id, input) => {
    const result = await updateCategoryAction(id, input);

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
    expectNoWrites();
  });

  it('saves only the fields it received', async () => {
    const result = await updateCategoryAction(3, { minPriceUSD: 1500 });

    expect(result).toEqual({ ok: true, data: { id: 3 } });
    expect(updateCategory).toHaveBeenCalledWith({
      where: { id: 3 },
      data: { minPriceUSD: 1500 },
      select: { id: true },
    });
    expect(revalidatePathMock.mock.calls).toEqual([
      ['/[locale]/admin/categories', 'page'],
      ['/[locale]/admin/categories/3/edit', 'page'],
    ]);
    expect(revalidateTagMock.mock.calls).toEqual([['categories'], ['puppies']]);
  });

  it('returns an error code when the write fails', async () => {
    updateCategory.mockRejectedValue(new Error('record not found'));

    const result = await updateCategoryAction(3, INPUT);

    expect(result).toEqual({ ok: false, code: 'update_category_failed' });
    expect(revalidatePathMock).not.toHaveBeenCalled();
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });
});

describe('deleteCategoryAction', () => {
  beforeEach(() => {
    findPuppies.mockResolvedValue([
      {
        fatherImage: `${CLOUD}/father.jpg`,
        motherImage: null,
        media: [{ mediaUrl: `${CLOUD}/luna.jpg` }],
      },
      { fatherImage: null, motherImage: `${CLOUD}/mother.jpg`, media: [] },
    ] as never);
  });

  it('deletes the media of its puppies after the delete', async () => {
    const result = await deleteCategoryAction(3);

    expect(result).toEqual({ ok: true, data: null });
    expect(findPuppies).toHaveBeenCalledWith(
      expect.objectContaining({ where: { categoryId: 3 } })
    );
    expect(deleteCategory).toHaveBeenCalledWith({ where: { id: 3 } });
    expect(deleteMediaByUrlsMock).toHaveBeenCalledWith([
      `${CLOUD}/luna.jpg`,
      `${CLOUD}/father.jpg`,
      `${CLOUD}/mother.jpg`,
    ]);
    expect(findPuppies.mock.invocationCallOrder[0]).toBeLessThan(
      deleteCategory.mock.invocationCallOrder[0]
    );
    expect(deleteCategory.mock.invocationCallOrder[0]).toBeLessThan(
      deleteMediaByUrlsMock.mock.invocationCallOrder[0]
    );
    expect(revalidatePathMock).toHaveBeenCalledWith(
      '/[locale]/admin/categories',
      'page'
    );
    expect(revalidateTagMock.mock.calls).toEqual([['categories'], ['puppies']]);
  });

  it('reads the urls and deletes in the same transaction', async () => {
    await deleteCategoryAction(3);

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
  });

  it('does not touch Cloudinary when the delete fails', async () => {
    deleteCategory.mockRejectedValue(new Error('record not found'));

    const result = await deleteCategoryAction(3);

    expect(result).toEqual({ ok: false, code: 'delete_category_failed' });
    expect(deleteMediaByUrlsMock).not.toHaveBeenCalled();
  });

  it('neither reads nor deletes without a session', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await deleteCategoryAction(3);

    expect(result).toEqual({ ok: false, code: 'unauthorized' });
    expectNoWrites();
  });

  it('neither reads nor deletes for an invalid id', async () => {
    const result = await deleteCategoryAction(-1);

    expect(result).toEqual({ ok: false, code: 'validation_failed' });
    expectNoWrites();
  });
});
