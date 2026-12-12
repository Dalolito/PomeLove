'use server';

import {
  categoryRepository,
  getCategoryByIdUseCase,
  getCategoryWithPuppiesUseCase,
  getAllCategoriesUseCase,
  createCategoryUseCase,
  updateCategoryUseCase,
  deleteCategoryUseCase,
  getFilteredCategoriesUseCase,
} from '@/infrastructure/config/dependencies';
import {
  CreateCategoryData,
  UpdateCategoryData,
} from '@/domain/entities/Category';
import { CategoryFilters } from '@/lib/types/filters';
import { revalidatePath } from 'next/cache';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import { deleteMediaByUrls } from '@/shared/media/cloudinary';
import { logValidationIssues } from '@/shared/validation/logValidationIssues';
import {
  categoryIdSchema,
  categorySchema,
  updateCategorySchema,
} from '@/features/categories/schemas';

export async function getAllCategoriesAction() {
  try {
    const categories = await getAllCategoriesUseCase.execute();
    return { success: true, data: categories };
  } catch (error) {
    console.error('Error getting all categories:', error);
    return { success: false, error: 'GET_CATEGORIES_FAILED' };
  }
}

export async function getFilteredCategoriesAction(filters: CategoryFilters) {
  try {
    const result = await getFilteredCategoriesUseCase.execute(filters);
    return result;
  } catch (error) {
    console.error('Error getting the filtered categories:', error);
    return { success: false, error: 'GET_FILTERED_CATEGORIES_FAILED' };
  }
}

export async function getCategoryByIdAction(id: number) {
  try {
    const result = await getCategoryByIdUseCase.execute(id.toString());
    return result;
  } catch (error) {
    console.error('Error getting category by ID:', error);
    return { success: false, error: 'GET_CATEGORY_FAILED' };
  }
}

export async function getCategoryWithPuppiesAction(id: number) {
  try {
    const result = await getCategoryWithPuppiesUseCase.execute(id.toString());
    return result;
  } catch (error) {
    console.error('Error getting category with puppies:', error);
    return { success: false, error: 'GET_CATEGORY_WITH_PUPPIES_FAILED' };
  }
}

export async function createCategoryAction(data: CreateCategoryData) {
  try {
    await requireAdmin();

    const parsed = categorySchema.safeParse(data);
    if (!parsed.success) {
      logValidationIssues('createCategoryAction', parsed.error);
      return { success: false, error: 'validation_failed' };
    }

    const category = await createCategoryUseCase.execute(parsed.data);

    revalidatePath('/[locale]/admin/categories', 'page');

    return { success: true, data: category };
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
  data: UpdateCategoryData
) {
  try {
    await requireAdmin();

    const parsedId = categoryIdSchema.safeParse(id);
    if (!parsedId.success) {
      logValidationIssues('updateCategoryAction', parsedId.error);
      return { success: false, error: 'validation_failed' };
    }

    const parsed = updateCategorySchema.safeParse(data);
    if (!parsed.success) {
      logValidationIssues('updateCategoryAction', parsed.error);
      return { success: false, error: 'validation_failed' };
    }

    const category = await updateCategoryUseCase.execute({
      id: parsedId.data.toString(),
      ...parsed.data,
    });

    revalidatePath('/[locale]/admin/categories', 'page');
    revalidatePath(`/[locale]/admin/categories/${parsedId.data}/edit`, 'page');

    return { success: true, data: category };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error updating category:', error);
    return { success: false, error: 'UPDATE_CATEGORY_FAILED' };
  }
}

export async function deleteCategoryAction(id: number) {
  try {
    await requireAdmin();

    const parsedId = categoryIdSchema.safeParse(id);
    if (!parsedId.success) {
      logValidationIssues('deleteCategoryAction', parsedId.error);
      return { success: false, error: 'validation_failed' };
    }

    // its puppies are deleted in cascade, so read their urls first
    const mediaUrls = await findCategoryMediaUrls(parsedId.data);
    await deleteCategoryUseCase.execute({ id: parsedId.data.toString() });
    // only after the delete: a failed delete never touches Cloudinary
    await deleteMediaByUrls(mediaUrls);

    revalidatePath('/[locale]/admin/categories', 'page');

    return { success: true };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error deleting category:', error);
    return { success: false, error: 'DELETE_CATEGORY_FAILED' };
  }
}

// not exported, so it is not a server action endpoint
async function findCategoryMediaUrls(categoryId: number): Promise<string[]> {
  const puppies = await prisma.puppy.findMany({
    where: { categoryId },
    select: {
      fatherImage: true,
      motherImage: true,
      media: { select: { mediaUrl: true } },
    },
  });

  return puppies
    .flatMap(puppy => [
      ...puppy.media.map(file => file.mediaUrl),
      puppy.fatherImage,
      puppy.motherImage,
    ])
    .filter((url): url is string => url !== null);
}
