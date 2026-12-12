'use server';

import 'server-only';
import { revalidatePath, revalidateTag } from 'next/cache';
import type { Prisma } from '@prisma/client';
import { requireAdmin, UnauthorizedError } from '@/shared/auth/session';
import { prisma } from '@/shared/db/client';
import { CACHE_TAGS } from '@/shared/config/cache-tags';
import {
  deleteMediaByUrls,
  getCloudinaryCloudName,
} from '@/shared/media/cloudinary';
import type {
  ActionErrorCode,
  ActionResult,
} from '@/shared/utils/action-result';
import { logValidationIssues } from '@/shared/validation/log-validation-issues';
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

// every Cloudinary url a puppy stores
const storedMediaSelect = {
  fatherImage: true,
  motherImage: true,
  media: { select: { mediaUrl: true } },
} satisfies Prisma.PuppySelect;

type StoredMedia = Prisma.PuppyGetPayload<{ select: typeof storedMediaSelect }>;

type FilterPuppiesResult = ActionResult<
  PuppyCardData[],
  'validation_failed' | 'filter_puppies_failed'
>;

type FilterAdminPuppiesResult = ActionResult<
  AdminPuppyRow[],
  'unauthorized' | 'validation_failed' | 'filter_puppies_failed'
>;

type WriteError = 'unauthorized' | 'server_misconfigured' | 'validation_failed';

type SavePuppyResult<FailureCode extends ActionErrorCode> = ActionResult<
  { id: string },
  WriteError | FailureCode
>;

type DeletePuppyResult = ActionResult<
  null,
  'unauthorized' | 'validation_failed' | 'delete_puppy_failed'
>;

// public read of catalog data: the only action that skips requireAdmin()
export async function filterPuppiesAction(
  filters: unknown
): Promise<FilterPuppiesResult> {
  const parsed = catalogFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    logValidationIssues('filterPuppiesAction', parsed.error);
    return { ok: false, code: 'validation_failed' };
  }

  try {
    const puppies = await listPuppies(parsed.data);
    return { ok: true, data: puppies };
  } catch (error) {
    console.error('Error getting filtered puppies:', error);
    return { ok: false, code: 'filter_puppies_failed' };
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
      return { ok: false, code: 'validation_failed' };
    }

    const puppies = await listAdminPuppies(parsed.data);
    return { ok: true, data: puppies };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: 'unauthorized' };
    }
    console.error('Error getting filtered admin puppies:', error);
    return { ok: false, code: 'filter_puppies_failed' };
  }
}

export async function createPuppyAction(
  input: PuppyFormSubmission
): Promise<SavePuppyResult<'create_puppy_failed'>> {
  try {
    await requireAdmin();

    const cloudName = getCloudinaryCloudName();
    if (!cloudName) return { ok: false, code: 'server_misconfigured' };

    const { createPuppySchema } = buildPuppySchemas(cloudName);
    const parsed = createPuppySchema.safeParse(keepUploadedMedia(input));
    if (!parsed.success) {
      logValidationIssues('createPuppyAction', parsed.error);
      return { ok: false, code: 'validation_failed' };
    }

    const puppyId = await insertPuppy(parsed.data);

    revalidatePath(ADMIN_PUPPIES_PATH, 'page');
    revalidateTag(CACHE_TAGS.puppies);

    return { ok: true, data: { id: String(puppyId) } };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: 'unauthorized' };
    }
    console.error('Error creating puppy:', error);
    return { ok: false, code: 'create_puppy_failed' };
  }
}

export async function updatePuppyAction(
  id: string,
  input: Partial<PuppyFormSubmission>
): Promise<SavePuppyResult<'update_puppy_failed'>> {
  try {
    await requireAdmin();

    const cloudName = getCloudinaryCloudName();
    if (!cloudName) return { ok: false, code: 'server_misconfigured' };

    const parsedId = puppyIdSchema.safeParse(id);
    if (!parsedId.success) {
      logValidationIssues('updatePuppyAction', parsedId.error);
      return { ok: false, code: 'validation_failed' };
    }

    const { updatePuppySchema } = buildPuppySchemas(cloudName);
    const parsed = updatePuppySchema.safeParse(keepUploadedMedia(input));
    if (!parsed.success) {
      logValidationIssues('updatePuppyAction', parsed.error);
      return { ok: false, code: 'validation_failed' };
    }

    const removedUrls = await savePuppyChanges(parsedId.data, parsed.data);
    // only after the commit: a failed save never touches Cloudinary
    await deleteMediaByUrls(removedUrls);

    const puppyId = String(parsedId.data);
    revalidatePath(ADMIN_PUPPIES_PATH, 'page');
    revalidatePath(`${ADMIN_PUPPIES_PATH}/${puppyId}`, 'page');
    revalidatePath(`${ADMIN_PUPPIES_PATH}/${puppyId}/edit`, 'page');
    revalidateTag(CACHE_TAGS.puppies);

    return { ok: true, data: { id: puppyId } };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: 'unauthorized' };
    }
    console.error('Error updating puppy:', error);
    return { ok: false, code: 'update_puppy_failed' };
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
      return { ok: false, code: 'validation_failed' };
    }

    const mediaUrls = await removePuppy(parsedId.data);
    // only after the commit: a failed delete never touches Cloudinary
    await deleteMediaByUrls(mediaUrls);

    revalidatePath(ADMIN_PUPPIES_PATH, 'page');
    revalidateTag(CACHE_TAGS.puppies);

    return { ok: true, data: null };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: 'unauthorized' };
    }
    console.error('Error deleting puppy:', error);
    return { ok: false, code: 'delete_puppy_failed' };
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

// media, when present, replaces every stored file of the puppy; returns the
// urls the puppy no longer uses
async function savePuppyChanges(
  id: number,
  data: UpdatePuppyData
): Promise<string[]> {
  const { media, ...columns } = data;

  return prisma.$transaction(async tx => {
    const stored = await tx.puppy.findUnique({
      where: { id },
      select: storedMediaSelect,
    });
    await tx.puppy.update({
      where: { id },
      data: columns,
      select: { id: true },
    });
    if (media !== undefined) {
      await tx.puppyMedia.deleteMany({ where: { puppyId: id } });
      await insertMedia(tx, id, media);
    }
    return stored ? findRemovedMediaUrls(stored, data) : [];
  });
}

// puppy_media rows go with it (onDelete: Cascade); returns the urls it used
async function removePuppy(id: number): Promise<string[]> {
  return prisma.$transaction(async tx => {
    const stored = await tx.puppy.findUnique({
      where: { id },
      select: storedMediaSelect,
    });
    await tx.puppy.delete({ where: { id } });
    return stored ? listMediaUrls(stored) : [];
  });
}

function listMediaUrls(stored: StoredMedia): string[] {
  return [
    ...stored.media.map(file => file.mediaUrl),
    stored.fatherImage,
    stored.motherImage,
  ].filter((url): url is string => url !== null);
}

// a field missing from the update was not touched, so its url stays
function findRemovedMediaUrls(
  stored: StoredMedia,
  data: UpdatePuppyData
): string[] {
  const removedUrls: string[] = [];

  if (data.media !== undefined) {
    const keptUrls = new Set(data.media.map(file => file.url));
    removedUrls.push(
      ...stored.media
        .map(file => file.mediaUrl)
        .filter(url => !keptUrls.has(url))
    );
  }

  for (const field of ['fatherImage', 'motherImage'] as const) {
    const storedUrl = stored[field];
    const newUrl = data[field];
    if (storedUrl && newUrl !== undefined && newUrl !== storedUrl) {
      removedUrls.push(storedUrl);
    }
  }

  return removedUrls;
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
