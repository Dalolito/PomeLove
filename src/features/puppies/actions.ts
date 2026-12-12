'use server';

import 'server-only';
import { revalidatePath } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import { getCloudinaryCloudName } from '@/shared/media/cloudinary';
import { logValidationIssues } from '@/shared/validation/logValidationIssues';
import { listAdminPuppies, listPuppies } from '@/features/puppies/queries';
import {
  adminPuppyFiltersSchema,
  buildPuppySchemas,
  catalogFiltersSchema,
  puppyIdSchema,
} from '@/features/puppies/schemas';
import type {
  AdminPuppyRow,
  CreatePuppyData,
  PuppyCardData,
  PuppyFormSubmission,
  UpdatePuppyData,
} from '@/features/puppies/types';

const ADMIN_PUPPIES_PATH = '/[locale]/admin/puppys';

type FilterPuppiesResult =
  | { success: true; puppies: PuppyCardData[] }
  | {
      success: false;
      error: 'validation_failed' | 'GET_FILTERED_PUPPIES_FAILED';
    };

type FilterAdminPuppiesResult =
  | { success: true; puppies: AdminPuppyRow[] }
  | {
      success: false;
      error:
        | 'unauthorized'
        | 'validation_failed'
        | 'GET_FILTERED_PUPPIES_FAILED';
    };

type WriteError = 'unauthorized' | 'server_misconfigured' | 'validation_failed';

type SavePuppyResult<FailureCode extends string> =
  | { success: true; data: { id: string } }
  | { success: false; error: WriteError | FailureCode };

type DeletePuppyResult =
  | { success: true }
  | {
      success: false;
      error: 'unauthorized' | 'validation_failed' | 'DELETE_PUPPY_FAILED';
    };

// public read of catalog data: the only action that skips requireAdmin()
export async function filterPuppiesAction(
  filters: unknown
): Promise<FilterPuppiesResult> {
  const parsed = catalogFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    logValidationIssues('filterPuppiesAction', parsed.error);
    return { success: false, error: 'validation_failed' };
  }

  try {
    const puppies = await listPuppies(parsed.data);
    return { success: true, puppies };
  } catch (error) {
    console.error('Error getting filtered puppies:', error);
    return { success: false, error: 'GET_FILTERED_PUPPIES_FAILED' };
  }
}

export async function filterAdminPuppiesAction(
  filters: unknown
): Promise<FilterAdminPuppiesResult> {
  try {
    await requireAdmin();

    const parsed = adminPuppyFiltersSchema.safeParse(filters);
    if (!parsed.success) {
      logValidationIssues('filterAdminPuppiesAction', parsed.error);
      return { success: false, error: 'validation_failed' };
    }

    const puppies = await listAdminPuppies(parsed.data);
    return { success: true, puppies };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error getting filtered admin puppies:', error);
    return { success: false, error: 'GET_FILTERED_PUPPIES_FAILED' };
  }
}

export async function createPuppyAction(
  input: PuppyFormSubmission
): Promise<SavePuppyResult<'CREATE_PUPPY_FAILED'>> {
  try {
    await requireAdmin();

    const cloudName = getCloudinaryCloudName();
    if (!cloudName) return { success: false, error: 'server_misconfigured' };

    const { createPuppySchema } = buildPuppySchemas(cloudName);
    const parsed = createPuppySchema.safeParse(keepUploadedMedia(input));
    if (!parsed.success) {
      logValidationIssues('createPuppyAction', parsed.error);
      return { success: false, error: 'validation_failed' };
    }

    const puppyId = await insertPuppy(parsed.data);

    revalidatePath(ADMIN_PUPPIES_PATH, 'page');

    return { success: true, data: { id: String(puppyId) } };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error creating puppy:', error);
    return { success: false, error: 'CREATE_PUPPY_FAILED' };
  }
}

export async function updatePuppyAction(
  id: string,
  input: Partial<PuppyFormSubmission>
): Promise<SavePuppyResult<'UPDATE_PUPPY_FAILED'>> {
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
    const parsed = updatePuppySchema.safeParse(keepUploadedMedia(input));
    if (!parsed.success) {
      logValidationIssues('updatePuppyAction', parsed.error);
      return { success: false, error: 'validation_failed' };
    }

    await savePuppyChanges(parsedId.data, parsed.data);

    const puppyId = String(parsedId.data);
    revalidatePath(ADMIN_PUPPIES_PATH, 'page');
    revalidatePath(`${ADMIN_PUPPIES_PATH}/${puppyId}`, 'page');
    revalidatePath(`${ADMIN_PUPPIES_PATH}/${puppyId}/edit`, 'page');

    return { success: true, data: { id: puppyId } };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error updating puppy:', error);
    return { success: false, error: 'UPDATE_PUPPY_FAILED' };
  }
}

export async function deletePuppyAction(
  id: string
): Promise<DeletePuppyResult> {
  try {
    await requireAdmin();

    const parsedId = puppyIdSchema.safeParse(id);
    if (!parsedId.success) {
      logValidationIssues('deletePuppyAction', parsedId.error);
      return { success: false, error: 'validation_failed' };
    }

    await removePuppy(parsedId.data);

    revalidatePath(ADMIN_PUPPIES_PATH, 'page');

    return { success: true };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { success: false, error: 'unauthorized' };
    }
    console.error('Error deleting puppy:', error);
    return { success: false, error: 'DELETE_PUPPY_FAILED' };
  }
}

// private helpers: not exported, so they are not server action endpoints

// the client sends media still being uploaded; only uploaded files are saved
function keepUploadedMedia<T>(data: T): T {
  const media = (data as { media?: unknown } | null)?.media;
  if (!Array.isArray(media)) return data;
  return { ...data, media: media.filter(file => file?.isUploaded) };
}

async function insertPuppy(data: CreatePuppyData): Promise<number> {
  const { media, available, ...columns } = data;

  return prisma.$transaction(async tx => {
    const puppy = await tx.puppy.create({
      data: { ...columns, available: available ?? true },
      select: { id: true },
    });
    await insertMedia(tx, puppy.id, media);
    return puppy.id;
  });
}

// media, when present, replaces every stored file of the puppy
async function savePuppyChanges(
  id: number,
  data: UpdatePuppyData
): Promise<void> {
  const { media, ...columns } = data;

  await prisma.$transaction(async tx => {
    await tx.puppy.update({
      where: { id },
      data: columns,
      select: { id: true },
    });
    if (media === undefined) return;

    await tx.puppyMedia.deleteMany({ where: { puppyId: id } });
    await insertMedia(tx, id, media);
  });
}

// puppy_media rows go with it (onDelete: Cascade)
async function removePuppy(id: number): Promise<void> {
  await prisma.puppy.delete({ where: { id } });
}

async function insertMedia(
  tx: Prisma.TransactionClient,
  puppyId: number,
  media: CreatePuppyData['media']
): Promise<void> {
  if (media.length === 0) return;

  await tx.puppyMedia.createMany({
    data: media.map(file => ({
      puppyId,
      mediaUrl: file.url,
      mediaType: file.type,
    })),
  });
}
