'use server';

import {
  createPuppyUseCase,
  getAllPuppiesUseCase,
  getPuppyByIdUseCase,
  updatePuppyUseCase,
  deletePuppyUseCase,
  getFilteredPuppiesUseCase,
  getPuppyDetailUseCase,
} from '@/infrastructure/config/dependencies';
import { CreatePuppyData, UpdatePuppyData } from '@/domain/entities/Puppy';
import { PuppyFilters } from '@/features/puppies/types';
import { revalidatePath } from 'next/cache';
import { getCloudinaryCloudName } from '@/shared/media/cloudinary';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { logValidationIssues } from '@/shared/validation/logValidationIssues';
import { buildPuppySchemas, puppyIdSchema } from '@/features/puppies/schemas';

// the client sends media still being uploaded; only uploaded files are saved
function keepUploadedMedia<T>(data: T): T {
  const media = (data as { media?: unknown } | null)?.media;
  if (!Array.isArray(media)) return data;
  return { ...data, media: media.filter(file => file?.isUploaded) };
}

export async function createPuppyAction(data: CreatePuppyData) {
  try {
    await requireAdmin();

    const cloudName = getCloudinaryCloudName();
    if (!cloudName) return { success: false, error: 'server_misconfigured' };

    const { createPuppySchema } = buildPuppySchemas(cloudName);
    const parsed = createPuppySchema.safeParse(keepUploadedMedia(data));
    if (!parsed.success) {
      logValidationIssues('createPuppyAction', parsed.error);
      return { success: false, error: 'validation_failed' };
    }

    const puppy = await createPuppyUseCase.execute(parsed.data);

    revalidatePath('/[locale]/admin/puppys', 'page');

    return { success: true, data: puppy };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error creating puppy:', error);
    return { success: false, error: 'CREATE_PUPPY_FAILED' };
  }
}

export async function updatePuppyAction(id: string, data: UpdatePuppyData) {
  try {
    await requireAdmin();

    const cloudName = getCloudinaryCloudName();
    if (!cloudName) return { success: false, error: 'server_misconfigured' };

    const parsedId = puppyIdSchema.safeParse(id);
    if (!parsedId.success) {
      logValidationIssues('updatePuppyAction', parsedId.error);
      return { success: false, error: 'validation_failed' };
    }

    const { updatePuppySchema } = buildPuppySchemas(cloudName);
    const parsed = updatePuppySchema.safeParse(keepUploadedMedia(data));
    if (!parsed.success) {
      logValidationIssues('updatePuppyAction', parsed.error);
      return { success: false, error: 'validation_failed' };
    }

    const puppyId = String(parsedId.data);
    const puppy = await updatePuppyUseCase.execute({
      id: puppyId,
      ...parsed.data,
    });

    revalidatePath('/[locale]/admin/puppys', 'page');
    revalidatePath(`/[locale]/admin/puppys/${puppyId}`, 'page');
    revalidatePath(`/[locale]/admin/puppys/${puppyId}/edit`, 'page');

    return { success: true, data: puppy };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error updating puppy:', error);
    return { success: false, error: 'UPDATE_PUPPY_FAILED' };
  }
}

export async function getPuppyByIdAction(id: string) {
  try {
    const result = await getPuppyByIdUseCase.execute(id);
    return result;
  } catch (error) {
    console.error('Error getting puppy by ID:', error);
    return { success: false, error: 'GET_PUPPY_FAILED' };
  }
}

export async function getAllPuppiesAction() {
  try {
    const result = await getAllPuppiesUseCase.execute();
    return result;
  } catch (error) {
    console.error('Error getting all puppies:', error);
    return { success: false, error: 'GET_PUPPIES_FAILED' };
  }
}

export async function deletePuppyAction(id: string) {
  try {
    await requireAdmin();

    const parsedId = puppyIdSchema.safeParse(id);
    if (!parsedId.success) {
      logValidationIssues('deletePuppyAction', parsedId.error);
      return { success: false, error: 'validation_failed' };
    }

    await deletePuppyUseCase.execute({ id: String(parsedId.data) });

    revalidatePath('/[locale]/admin/puppys', 'page');

    return { success: true };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error deleting puppy:', error);
    return { success: false, error: 'DELETE_PUPPY_FAILED' };
  }
}

export async function getFilteredPuppiesAction(filters: PuppyFilters) {
  try {
    const result = await getFilteredPuppiesUseCase.execute(filters);
    return result;
  } catch (error) {
    console.error('Error getting filtered puppies:', error);
    return { success: false, error: 'GET_FILTERED_PUPPIES_FAILED' };
  }
}

export async function getPuppyDetailAction(id: string) {
  try {
    const result = await getPuppyDetailUseCase.execute(id);
    return result;
  } catch (error) {
    console.error('Error getting puppy detail:', error);
    return { success: false, error: 'GET_PUPPY_DETAIL_FAILED' };
  }
}
