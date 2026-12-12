import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { revalidatePath } from 'next/cache';
import { deleteCategoryAction } from '@/actions/categoryActions';
import { deleteCategoryUseCase } from '@/infrastructure/config/dependencies';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import { deleteMediaByUrls } from '@/shared/media/cloudinary';

vi.mock('@/infrastructure/config/dependencies', () => ({
  deleteCategoryUseCase: { execute: vi.fn() },
}));

vi.mock('@/shared/auth/session', async importOriginal => ({
  ...(await importOriginal<typeof import('@/shared/auth/session')>()),
  requireAdmin: vi.fn(),
}));

vi.mock('@/shared/db/client', () => ({
  prisma: { puppy: { findMany: vi.fn() } },
}));

vi.mock('@/shared/media/cloudinary', () => ({ deleteMediaByUrls: vi.fn() }));

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

const deleteCategory = vi.mocked(deleteCategoryUseCase.execute);
const requireAdminMock = vi.mocked(requireAdmin);
const findPuppies = vi.mocked(prisma.puppy.findMany);
const deleteMediaByUrlsMock = vi.mocked(deleteMediaByUrls);

const CLOUD = 'https://res.cloudinary.com/demo/image/upload/v1';

describe('deleteCategoryAction', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    requireAdminMock.mockResolvedValue(undefined);
    deleteCategory.mockResolvedValue(undefined);
    findPuppies.mockResolvedValue([
      {
        fatherImage: `${CLOUD}/father.jpg`,
        motherImage: null,
        media: [{ mediaUrl: `${CLOUD}/luna.jpg` }],
      },
      {
        fatherImage: null,
        motherImage: `${CLOUD}/mother.jpg`,
        media: [],
      },
    ] as never);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deletes the media of its puppies after the delete', async () => {
    const result = await deleteCategoryAction(3);

    expect(result).toEqual({ success: true });
    expect(findPuppies).toHaveBeenCalledWith(
      expect.objectContaining({ where: { categoryId: 3 } })
    );
    expect(deleteCategory).toHaveBeenCalledWith({ id: '3' });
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
    expect(revalidatePath).toHaveBeenCalledWith(
      '/[locale]/admin/categories',
      'page'
    );
  });

  it('does not touch Cloudinary when the delete fails', async () => {
    deleteCategory.mockRejectedValue(new Error('Category not found'));

    const result = await deleteCategoryAction(3);

    expect(result).toEqual({
      success: false,
      error: 'DELETE_CATEGORY_FAILED',
    });
    expect(deleteMediaByUrlsMock).not.toHaveBeenCalled();
  });

  it('neither reads nor deletes without a session', async () => {
    requireAdminMock.mockRejectedValue(new UnauthorizedError());

    const result = await deleteCategoryAction(3);

    expect(result).toEqual({ success: false, error: 'unauthorized' });
    expect(findPuppies).not.toHaveBeenCalled();
    expect(deleteCategory).not.toHaveBeenCalled();
    expect(deleteMediaByUrlsMock).not.toHaveBeenCalled();
  });

  it('neither reads nor deletes for an invalid id', async () => {
    const result = await deleteCategoryAction(-1);

    expect(result).toEqual({ success: false, error: 'validation_failed' });
    expect(findPuppies).not.toHaveBeenCalled();
    expect(deleteCategory).not.toHaveBeenCalled();
    expect(deleteMediaByUrlsMock).not.toHaveBeenCalled();
  });
});
