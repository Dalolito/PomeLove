'use server';

import 'server-only';
import { revalidatePath } from 'next/cache';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import { deleteMediaByUrls } from '@/shared/media/cloudinary';
import { logValidationIssues } from '@/shared/validation/logValidationIssues';
import {
  countCategoryPuppies,
  listAdminCategories,
} from '@/features/categories/queries';
import {
  adminCategoryFiltersSchema,
  categoryIdSchema,
  categorySchema,
  updateCategorySchema,
} from '@/features/categories/schemas';
import type {
  CategoryItem,
  CreateCategoryData,
  UpdateCategoryData,
} from '@/features/categories/types';

const ADMIN_CATEGORIES_PATH = '/[locale]/admin/categories';

type ReadError = 'unauthorized' | 'validation_failed';

type FilterAdminCategoriesResult =
  | { success: true; categories: CategoryItem[] }
  | { success: false; error: ReadError | 'GET_FILTERED_CATEGORIES_FAILED' };

type CountCategoryPuppiesResult =
  | { success: true; puppiesCount: number }
  | { success: false; error: ReadError | 'GET_CATEGORY_WITH_PUPPIES_FAILED' };

type SaveCategoryResult<FailureCode extends string> =
  | { success: true; data: { id: number } }
  | { success: false; error: ReadError | FailureCode };

type DeleteCategoryResult =
  | { success: true }
  | { success: false; error: ReadError | 'DELETE_CATEGORY_FAILED' };

export async function filterAdminCategoriesAction(
  filters: unknown
): Promise<FilterAdminCategoriesResult> {
  try {
    await requireAdmin();

    const parsed = adminCategoryFiltersSchema.safeParse(filters);
    if (!parsed.success) {
      logValidationIssues('filterAdminCategoriesAction', parsed.error);
      return { success: false, error: 'validation_failed' };
    }

    const categories = await listAdminCategories(parsed.data);
    return { success: true, categories };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error getting the filtered categories:', error);
    return { success: false, error: 'GET_FILTERED_CATEGORIES_FAILED' };
  }
}

// the delete button only needs the number of puppies to warn about
export async function countCategoryPuppiesAction(
  id: unknown
): Promise<CountCategoryPuppiesResult> {
  try {
    await requireAdmin();

    const parsedId = categoryIdSchema.safeParse(id);
    if (!parsedId.success) {
      logValidationIssues('countCategoryPuppiesAction', parsedId.error);
      return { success: false, error: 'validation_failed' };
    }

    const puppiesCount = await countCategoryPuppies(parsedId.data);
    if (puppiesCount === null) {
      return { success: false, error: 'GET_CATEGORY_WITH_PUPPIES_FAILED' };
    }
    return { success: true, puppiesCount };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error counting category puppies:', error);
    return { success: false, error: 'GET_CATEGORY_WITH_PUPPIES_FAILED' };
  }
}

export async function createCategoryAction(
  input: CreateCategoryData
): Promise<SaveCategoryResult<'CREATE_CATEGORY_FAILED'>> {
  try {
    await requireAdmin();

    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      logValidationIssues('createCategoryAction', parsed.error);
      return { success: false, error: 'validation_failed' };
    }

    const categoryId = await insertCategory(parsed.data);

    revalidatePath(ADMIN_CATEGORIES_PATH, 'page');

    return { success: true, data: { id: categoryId } };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error creating category:', error);
    return { success: false, error: 'CREATE_CATEGORY_FAILED' };
  }
}

export async function updateCategoryAction(
  id: number,
  input: UpdateCategoryData
): Promise<SaveCategoryResult<'UPDATE_CATEGORY_FAILED'>> {
  try {
    await requireAdmin();

    const parsedId = categoryIdSchema.safeParse(id);
    if (!parsedId.success) {
      logValidationIssues('updateCategoryAction', parsedId.error);
      return { success: false, error: 'validation_failed' };
    }

    const parsed = updateCategorySchema.safeParse(input);
    if (!parsed.success) {
      logValidationIssues('updateCategoryAction', parsed.error);
      return { success: false, error: 'validation_failed' };
    }

    await saveCategoryChanges(parsedId.data, parsed.data);

    revalidatePath(ADMIN_CATEGORIES_PATH, 'page');
    revalidatePath(`${ADMIN_CATEGORIES_PATH}/${parsedId.data}/edit`, 'page');

    return { success: true, data: { id: parsedId.data } };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error updating category:', error);
    return { success: false, error: 'UPDATE_CATEGORY_FAILED' };
  }
}

export async function deleteCategoryAction(
  id: number
): Promise<DeleteCategoryResult> {
  try {
    await requireAdmin();

    const parsedId = categoryIdSchema.safeParse(id);
    if (!parsedId.success) {
      logValidationIssues('deleteCategoryAction', parsedId.error);
      return { success: false, error: 'validation_failed' };
    }

    const mediaUrls = await removeCategory(parsedId.data);
    // only after the commit: a failed delete never touches Cloudinary
    await deleteMediaByUrls(mediaUrls);

    revalidatePath(ADMIN_CATEGORIES_PATH, 'page');

    return { success: true };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error deleting category:', error);
    return { success: false, error: 'DELETE_CATEGORY_FAILED' };
  }
}

// private helpers: not exported, so they are not server action endpoints

async function insertCategory(data: CreateCategoryData): Promise<number> {
  const category = await prisma.category.create({
    data,
    select: { id: true },
  });
  return category.id;
}

async function saveCategoryChanges(
  id: number,
  data: UpdateCategoryData
): Promise<void> {
  await prisma.category.update({
    where: { id },
    data,
    select: { id: true },
  });
}

// its puppies go with it (onDelete: Cascade); returns the media urls they used
async function removeCategory(id: number): Promise<string[]> {
  return prisma.$transaction(async tx => {
    const puppies = await tx.puppy.findMany({
      where: { categoryId: id },
      select: {
        fatherImage: true,
        motherImage: true,
        media: { select: { mediaUrl: true } },
      },
    });
    await tx.category.delete({ where: { id } });

    return puppies
      .flatMap(puppy => [
        ...puppy.media.map(file => file.mediaUrl),
        puppy.fatherImage,
        puppy.motherImage,
      ])
      .filter((url): url is string => url !== null);
  });
}
