'use server';

import 'server-only';
import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import { CACHE_TAGS } from '@/shared/config/cache-tags';
import { deleteMediaByUrls } from '@/shared/media/cloudinary';
import type {
  ActionErrorCode,
  ActionResult,
} from '@/shared/utils/action-result';
import { logValidationIssues } from '@/shared/validation/log-validation-issues';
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

type FilterAdminCategoriesResult = ActionResult<
  CategoryItem[],
  ReadError | 'filter_categories_failed'
>;

type CountCategoryPuppiesResult = ActionResult<
  number,
  ReadError | 'count_category_puppies_failed'
>;

type SaveCategoryResult<FailureCode extends ActionErrorCode> = ActionResult<
  { id: number },
  ReadError | FailureCode
>;

type DeleteCategoryResult = ActionResult<
  null,
  ReadError | 'delete_category_failed'
>;

export async function filterAdminCategoriesAction(
  filters: unknown
): Promise<FilterAdminCategoriesResult> {
  try {
    await requireAdmin();

    const parsed = adminCategoryFiltersSchema.safeParse(filters);
    if (!parsed.success) {
      logValidationIssues('filterAdminCategoriesAction', parsed.error);
      return { ok: false, code: 'validation_failed' };
    }

    const categories = await listAdminCategories(parsed.data);
    return { ok: true, data: categories };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: 'unauthorized' };
    }
    console.error('Error getting the filtered categories:', error);
    return { ok: false, code: 'filter_categories_failed' };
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
      return { ok: false, code: 'validation_failed' };
    }

    const puppiesCount = await countCategoryPuppies(parsedId.data);
    if (puppiesCount === null) {
      return { ok: false, code: 'count_category_puppies_failed' };
    }
    return { ok: true, data: puppiesCount };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: 'unauthorized' };
    }
    console.error('Error counting category puppies:', error);
    return { ok: false, code: 'count_category_puppies_failed' };
  }
}

export async function createCategoryAction(
  input: CreateCategoryData
): Promise<SaveCategoryResult<'create_category_failed'>> {
  try {
    await requireAdmin();

    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      logValidationIssues('createCategoryAction', parsed.error);
      return { ok: false, code: 'validation_failed' };
    }

    const categoryId = await insertCategory(parsed.data);

    revalidatePath(ADMIN_CATEGORIES_PATH, 'page');
    revalidateTag(CACHE_TAGS.categories);

    return { ok: true, data: { id: categoryId } };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: 'unauthorized' };
    }
    console.error('Error creating category:', error);
    return { ok: false, code: 'create_category_failed' };
  }
}

export async function updateCategoryAction(
  id: number,
  input: UpdateCategoryData
): Promise<SaveCategoryResult<'update_category_failed'>> {
  try {
    await requireAdmin();

    const parsedId = categoryIdSchema.safeParse(id);
    if (!parsedId.success) {
      logValidationIssues('updateCategoryAction', parsedId.error);
      return { ok: false, code: 'validation_failed' };
    }

    const parsed = updateCategorySchema.safeParse(input);
    if (!parsed.success) {
      logValidationIssues('updateCategoryAction', parsed.error);
      return { ok: false, code: 'validation_failed' };
    }

    await saveCategoryChanges(parsedId.data, parsed.data);

    revalidatePath(ADMIN_CATEGORIES_PATH, 'page');
    revalidatePath(`${ADMIN_CATEGORIES_PATH}/${parsedId.data}/edit`, 'page');
    revalidateCategoryAndPuppyReads();

    return { ok: true, data: { id: parsedId.data } };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: 'unauthorized' };
    }
    console.error('Error updating category:', error);
    return { ok: false, code: 'update_category_failed' };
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
      return { ok: false, code: 'validation_failed' };
    }

    const mediaUrls = await removeCategory(parsedId.data);
    // only after the commit: a failed delete never touches Cloudinary
    await deleteMediaByUrls(mediaUrls);

    revalidatePath(ADMIN_CATEGORIES_PATH, 'page');
    revalidateCategoryAndPuppyReads();

    return { ok: true, data: null };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: 'unauthorized' };
    }
    console.error('Error deleting category:', error);
    return { ok: false, code: 'delete_category_failed' };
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

// puppy cards and details show the category name and price, and deleting a
// category deletes its puppies
function revalidateCategoryAndPuppyReads(): void {
  revalidateTag(CACHE_TAGS.categories);
  revalidateTag(CACHE_TAGS.puppies);
}
